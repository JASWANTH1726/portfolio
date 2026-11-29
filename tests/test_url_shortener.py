import re
import unittest
from unittest.mock import patch

from sqlalchemy.exc import SQLAlchemyError

from run_url_shortener import URL, _create_or_reuse_short_code, create_app, db


class URLShortenerTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app(
            {
                "APP_ENV": "testing",
                "SECRET_KEY": "test-key-not-for-production",
                "SQLALCHEMY_DATABASE_URI": "sqlite://",
                "ALLOWED_REDIRECT_HOSTS": "",
                "SESSION_COOKIE_SECURE": False,
            }
        )
        self.context = self.app.app_context()
        self.context.push()
        db.drop_all()
        db.create_all()
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.context.pop()

    def submit_url(self, url):
        page = self.client.get("/")
        token_match = re.search(
            r'name="csrf_token" value="([^"]+)"', page.get_data(as_text=True)
        )
        self.assertIsNotNone(token_match)
        return self.client.post(
            "/",
            data={"csrf_token": token_match.group(1), "long_url": url},
        )

    def test_valid_url_creates_short_link_and_redirects(self):
        response = self.submit_url("https://example.com/articles?id=1")

        self.assertEqual(response.status_code, 200)
        match = re.search(r"http://localhost/([A-Za-z0-9]{6})", response.get_data(as_text=True))
        self.assertIsNotNone(match)
        redirect_response = self.client.get(f"/{match.group(1)}")
        self.assertEqual(redirect_response.status_code, 302)
        self.assertEqual(
            redirect_response.headers["Location"], "https://example.com/articles?id=1"
        )

    def test_duplicate_url_reuses_existing_short_code(self):
        first = self.submit_url("https://example.com/same")
        second = self.submit_url("https://example.com/same")

        first_code = re.search(r"http://localhost/([A-Za-z0-9]{6})", first.get_data(as_text=True))
        second_code = re.search(r"http://localhost/([A-Za-z0-9]{6})", second.get_data(as_text=True))
        self.assertIsNotNone(first_code)
        self.assertIsNotNone(second_code)
        self.assertEqual(first_code.group(1), second_code.group(1))
        self.assertEqual(URL.query.count(), 1)

    def test_invalid_and_missing_urls_are_rejected(self):
        invalid = self.submit_url("javascript:alert(1)")
        missing = self.submit_url("")
        private = self.submit_url("http://127.0.0.1/admin")
        noncanonical_private = self.submit_url("http://2130706433/admin")

        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(missing.status_code, 400)
        self.assertEqual(private.status_code, 400)
        self.assertEqual(noncanonical_private.status_code, 400)
        self.assertEqual(URL.query.count(), 0)

    def test_destination_host_allowlist_is_enforced(self):
        self.app.config["ALLOWED_REDIRECT_HOSTS"] = frozenset({"allowed.example"})

        response = self.submit_url("https://other.example/path")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(URL.query.count(), 0)

    def test_invalid_short_codes_and_missing_codes_return_not_found(self):
        self.assertEqual(self.client.get("/bad!").status_code, 404)
        self.assertEqual(self.client.get("/ABC123").status_code, 404)

    def test_invalid_stored_destination_is_not_redirected(self):
        db.session.add(URL(long_url="javascript:alert(1)", short_code="ABC123"))
        db.session.commit()

        response = self.client.get("/ABC123")

        self.assertEqual(response.status_code, 410)
        self.assertNotIn("Location", response.headers)

    def test_database_errors_return_generic_service_error(self):
        with patch(
            "run_url_shortener._create_or_reuse_short_code",
            side_effect=SQLAlchemyError("private database detail"),
        ):
            response = self.submit_url("https://example.com")

        self.assertEqual(response.status_code, 503)
        self.assertIn("could not be saved", response.get_data(as_text=True))
        self.assertNotIn("private database detail", response.get_data(as_text=True))

    def test_short_code_collision_retries_with_a_new_code(self):
        db.session.add(URL(long_url="https://existing.example", short_code="aaaaaa"))
        db.session.commit()

        with patch(
            "run_url_shortener.generate_short_code",
            side_effect=["aaaaaa", "bbbbbb"],
        ):
            code = _create_or_reuse_short_code("https://new.example")

        self.assertEqual(code, "bbbbbb")

    def test_security_headers_are_present(self):
        response = self.client.get("/")

        self.assertEqual(response.headers["X-Content-Type-Options"], "nosniff")
        self.assertEqual(response.headers["X-Frame-Options"], "DENY")
        self.assertIn("frame-ancestors 'none'", response.headers["Content-Security-Policy"])

    def test_production_requires_https_base_and_host_allowlist(self):
        with self.assertRaisesRegex(RuntimeError, "ALLOWED_REDIRECT_HOSTS"):
            create_app(
                {
                    "APP_ENV": "production",
                    "SECRET_KEY": "x" * 40,
                    "PUBLIC_BASE_URL": "https://short.example",
                    "ALLOWED_REDIRECT_HOSTS": "",
                    "SQLALCHEMY_DATABASE_URI": "sqlite://",
                }
            )

        production_app = create_app(
            {
                "APP_ENV": "production",
                "SECRET_KEY": "x" * 40,
                "PUBLIC_BASE_URL": "https://short.example",
                "ALLOWED_REDIRECT_HOSTS": "allowed.example",
                "SQLALCHEMY_DATABASE_URI": "sqlite://",
            }
        )
        self.assertEqual(production_app.config["PUBLIC_BASE_URL"], "https://short.example")


if __name__ == "__main__":
    unittest.main()
