import ipaddress
import os
import re
import secrets
import string
from typing import Iterable, Optional
from urllib.parse import urlsplit, urlunsplit

from dotenv import load_dotenv
from flask import Flask, abort, current_app, redirect, render_template_string, request, session
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.exc import IntegrityError, SQLAlchemyError


load_dotenv()

db = SQLAlchemy()

SHORT_CODE_LENGTH = 6
SHORT_CODE_ALPHABET = string.ascii_letters + string.digits
SHORT_CODE_PATTERN = re.compile(r"^[A-Za-z0-9]{6}$")
HOST_LABEL_PATTERN = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$")
MAX_URL_LENGTH = 500
MAX_SHORT_CODE_ATTEMPTS = 5


class URL(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    long_url = db.Column(db.String(MAX_URL_LENGTH), nullable=False)
    short_code = db.Column(db.String(SHORT_CODE_LENGTH), unique=True, nullable=False)


def _normalize_host(hostname: str) -> str:
    hostname = hostname.rstrip(".")
    if not hostname:
        raise ValueError("Enter a valid destination URL.")

    try:
        return ipaddress.ip_address(hostname).compressed
    except ValueError:
        pass

    try:
        ascii_host = hostname.encode("idna").decode("ascii").lower()
    except UnicodeError as exc:
        raise ValueError("Enter a valid destination URL.") from exc

    labels = ascii_host.split(".")
    if (
        len(ascii_host) > 253
        or any(not label or len(label) > 63 or not HOST_LABEL_PATTERN.fullmatch(label) for label in labels)
        or labels[-1].isdigit()
        or re.fullmatch(r"0x[0-9a-f]+", labels[-1], re.IGNORECASE)
    ):
        raise ValueError("Enter a valid destination URL.")
    return ascii_host


def _parse_allowed_hosts(value: Iterable[str] | str | None) -> frozenset[str]:
    if value is None:
        return frozenset()
    entries = value.split(",") if isinstance(value, str) else value
    return frozenset(_normalize_host(host.strip()) for host in entries if host.strip())


def normalize_destination(
    value: str,
    allowed_hosts: Optional[frozenset[str]] = None,
) -> str:
    if not isinstance(value, str):
        raise ValueError("Enter a valid destination URL.")

    value = value.strip()
    if not value or len(value) > MAX_URL_LENGTH or any(ord(char) < 32 or char.isspace() for char in value):
        raise ValueError("Enter a valid destination URL.")

    try:
        parsed = urlsplit(value)
        hostname = parsed.hostname
        port = parsed.port
    except ValueError as exc:
        raise ValueError("Enter a valid destination URL.") from exc

    scheme = parsed.scheme.lower()
    if (
        scheme not in {"http", "https"}
        or not parsed.netloc
        or not hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.netloc.endswith(":")
    ):
        raise ValueError("Use an absolute HTTP or HTTPS URL without embedded credentials.")

    if port is not None and not 1 <= port <= 65535:
        raise ValueError("Enter a valid destination URL.")

    host = _normalize_host(hostname)
    if host.lower() == "localhost" or host.lower().endswith(".localhost"):
        raise ValueError("Local and private destinations are not allowed.")

    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        address = None
    if address is not None and not address.is_global:
        raise ValueError("Local and private destinations are not allowed.")

    if allowed_hosts is not None and host not in allowed_hosts:
        raise ValueError("This destination host is not allowed.")

    default_port = (scheme == "http" and port == 80) or (scheme == "https" and port == 443)
    netloc_host = f"[{host}]" if ":" in host else host
    netloc = netloc_host if port is None or default_port else f"{netloc_host}:{port}"
    normalized = urlunsplit((scheme, netloc, parsed.path, parsed.query, parsed.fragment))
    if len(normalized) > MAX_URL_LENGTH:
        raise ValueError("The destination URL is too long.")
    return normalized


def _normalize_public_base_url(value: Optional[str], production: bool) -> Optional[str]:
    if not value:
        if production:
            raise RuntimeError("PUBLIC_BASE_URL must be configured for production.")
        return None

    try:
        parsed = urlsplit(value.strip())
        hostname = parsed.hostname
        port = parsed.port
    except ValueError as exc:
        raise RuntimeError("PUBLIC_BASE_URL must be a valid absolute URL.") from exc

    scheme = parsed.scheme.lower()
    if (
        scheme not in ({"https"} if production else {"http", "https"})
        or not hostname
        or parsed.username is not None
        or parsed.password is not None
        or parsed.path not in ("", "/")
        or parsed.query
        or parsed.fragment
    ):
        raise RuntimeError("PUBLIC_BASE_URL must be an absolute HTTP(S) origin.")
    if port is not None and not 1 <= port <= 65535:
        raise RuntimeError("PUBLIC_BASE_URL must contain a valid port.")

    host = _normalize_host(hostname)
    netloc_host = f"[{host}]" if ":" in host else host
    default_port = (scheme == "http" and port == 80) or (scheme == "https" and port == 443)
    netloc = netloc_host if port is None or default_port else f"{netloc_host}:{port}"
    return urlunsplit((scheme, netloc, "", "", ""))


def generate_short_code() -> str:
    return "".join(secrets.choice(SHORT_CODE_ALPHABET) for _ in range(SHORT_CODE_LENGTH))


def _create_or_reuse_short_code(destination: str) -> str:
    existing = URL.query.filter_by(long_url=destination).first()
    if existing:
        return existing.short_code

    for _ in range(MAX_SHORT_CODE_ATTEMPTS):
        short_code = generate_short_code()
        db.session.add(URL(long_url=destination, short_code=short_code))
        try:
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            existing = URL.query.filter_by(long_url=destination).first()
            if existing:
                return existing.short_code
            if URL.query.filter_by(short_code=short_code).first():
                continue
            raise
        return short_code

    raise SQLAlchemyError("Unable to allocate a unique short code.")


FORM_TEMPLATE = """
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Student Link Manager</title>
  </head>
  <body>
    <main>
      <h1>Student Link Manager</h1>
      <form method="post">
        <input type="hidden" name="csrf_token" value="{{ csrf_token }}">
        <label for="long_url">URL to shorten</label>
        <input id="long_url" name="long_url" type="url" maxlength="500" required
               value="{{ submitted_url }}">
        <button type="submit">Shorten URL</button>
      </form>
      {% if error %}<p role="alert">{{ error }}</p>{% endif %}
      {% if short_url %}
        <p>Your short URL:
          <a href="{{ short_url }}" target="_blank" rel="noopener noreferrer">{{ short_url }}</a>
        </p>
      {% endif %}
    </main>
  </body>
</html>
"""


def create_app(test_config: Optional[dict] = None) -> Flask:
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        APP_ENV=os.getenv("APP_ENV", "development").lower(),
        SECRET_KEY=os.getenv("FLASK_SECRET_KEY"),
        SQLALCHEMY_DATABASE_URI=os.getenv("DATABASE_URL", "sqlite:///url.db"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        PUBLIC_BASE_URL=os.getenv("PUBLIC_BASE_URL"),
        ALLOWED_REDIRECT_HOSTS=os.getenv("ALLOWED_REDIRECT_HOSTS", ""),
        MAX_CONTENT_LENGTH=16 * 1024,
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.getenv("APP_ENV", "development").lower() == "production",
    )
    if test_config:
        app.config.update(test_config)

    app.config["APP_ENV"] = str(app.config["APP_ENV"]).lower()
    production = app.config["APP_ENV"] in {"production", "prod"}
    secret_key = str(app.config["SECRET_KEY"] or "").strip()
    if production and len(secret_key) < 32:
        raise RuntimeError("Set FLASK_SECRET_KEY to a strong random value for production.")
    if not secret_key:
        secret_key = secrets.token_urlsafe(32)
    app.config["SECRET_KEY"] = secret_key
    if not test_config or "SESSION_COOKIE_SECURE" not in test_config:
        app.config["SESSION_COOKIE_SECURE"] = production

    try:
        app.config["PUBLIC_BASE_URL"] = _normalize_public_base_url(
            app.config["PUBLIC_BASE_URL"], production
        )
    except ValueError as exc:
        raise RuntimeError("PUBLIC_BASE_URL contains an invalid host.") from exc

    try:
        app.config["ALLOWED_REDIRECT_HOSTS"] = _parse_allowed_hosts(
            app.config["ALLOWED_REDIRECT_HOSTS"]
        )
    except ValueError as exc:
        raise RuntimeError("ALLOWED_REDIRECT_HOSTS contains an invalid host.") from exc

    if production and not app.config["ALLOWED_REDIRECT_HOSTS"]:
        raise RuntimeError("ALLOWED_REDIRECT_HOSTS must be configured for production.")

    os.makedirs(app.instance_path, exist_ok=True)
    db.init_app(app)

    with app.app_context():
        db.create_all()

    @app.after_request
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; form-action 'self'; base-uri 'none'; "
            "frame-ancestors 'none'"
        )
        if production:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response

    def csrf_token() -> str:
        token = session.get("_csrf_token")
        if token is None:
            token = secrets.token_urlsafe(32)
            session["_csrf_token"] = token
        return token

    @app.route("/", methods=["GET", "POST"])
    def index():
        error = None
        short_url = None
        submitted_url = ""
        status_code = 200

        if request.method == "POST":
            submitted_url = request.form.get("long_url", "")
            supplied_token = request.form.get("csrf_token", "")
            expected_token = session.get("_csrf_token", "")
            if not expected_token or not secrets.compare_digest(supplied_token, expected_token):
                error = "Your form session expired. Refresh the page and try again."
                status_code = 400
            else:
                try:
                    destination = normalize_destination(
                        submitted_url, app.config["ALLOWED_REDIRECT_HOSTS"] or None
                    )
                except ValueError as exc:
                    error = str(exc)
                    status_code = 400
                else:
                    try:
                        short_code = _create_or_reuse_short_code(destination)
                    except SQLAlchemyError:
                        db.session.rollback()
                        current_app.logger.exception("Unable to save a shortened URL.")
                        error = "The link could not be saved right now. Please try again."
                        status_code = 503
                    else:
                        base_url = app.config["PUBLIC_BASE_URL"] or request.url_root.rstrip("/")
                        short_url = f"{base_url}/{short_code}"

        return (
            render_template_string(
                FORM_TEMPLATE,
                csrf_token=csrf_token(),
                error=error,
                short_url=short_url,
                submitted_url=submitted_url,
            ),
            status_code,
        )

    @app.route("/<short_code>")
    def redirect_short_url(short_code: str):
        if not SHORT_CODE_PATTERN.fullmatch(short_code):
            abort(404)

        try:
            record = URL.query.filter_by(short_code=short_code).first()
        except SQLAlchemyError:
            db.session.rollback()
            current_app.logger.exception("Unable to look up a shortened URL.")
            abort(503)

        if record is None:
            abort(404)

        try:
            destination = normalize_destination(
                record.long_url, app.config["ALLOWED_REDIRECT_HOSTS"] or None
            )
        except ValueError:
            current_app.logger.warning("Refusing redirect for invalid stored URL (code=%s).", short_code)
            abort(410)
        return redirect(destination)

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=app.config["APP_ENV"] == "development")
