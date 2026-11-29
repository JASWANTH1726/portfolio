# Jaswanth Portfolio

A responsive personal portfolio for Buddha Jaswanth Jai, a Computer Science Engineering student specializing in AI and Machine Learning. The site presents his profile, skills, internship experience, projects, certifications, resume, and contact links.

## Technology

- Portfolio: semantic HTML, responsive CSS, and vanilla JavaScript
- Typography: Bebas Neue and Inter, with a decorative loader font
- Student Link Manager backend: Python 3.10+, Flask, Flask-SQLAlchemy, and SQLite
- Hosting: static portfolio on Netlify; Flask backend requires a separate Python-capable host
- Current portfolio URL: <https://charming-stardust-a081e4.netlify.app/>

## Project structure

```text
.
├── index.html                   # Portfolio content and metadata
├── styles.css                   # Responsive design, themes, and motion
├── script.js                    # Navigation, scroll reveals, and footer year
├── resume-source.html           # Editable resume source
├── assets/
│   ├── favicon.svg              # BJJ monogram favicon
│   ├── profile.jpg              # Portfolio portrait
│   ├── BFDA103575.jpg           # Bluestock certificate preview
│   ├── resume.pdf               # Downloadable one-page resume
│   └── CodeAlpha_project        # Student Link Manager notebook
├── run_url_shortener.py         # Separate Flask backend
├── requirements.txt             # Backend and notebook dependencies
├── .env.example                 # Environment variable names/placeholders
├── Procfile                     # Waitress start command for backend hosting
└── tests/
    └── test_url_shortener.py    # Focused backend tests
```

## Projects

### Student Link Manager & URL Shortener

A Flask application that creates six-character short links, stores destinations in SQLite, reuses existing links for duplicate URLs, and redirects by short code. The app source is in `run_url_shortener.py`; the CodeAlpha notebook is in `assets/CodeAlpha_project`.

- Stack: Python, Flask, Flask-SQLAlchemy, SQLite, and Jinja
- [GitHub repository](https://github.com/JASWANTH1726/CodeAlpha_projectname)
- No working public live demo is linked from the portfolio. The previously deployed frontend calls a localhost API, and the Flask backend must be hosted separately.

### NewsHub

A full-stack news aggregator combining NewsAPI and RSS feeds, multilingual news, JWT authentication, and keyword-based recommendations.

- Stack: React, Vite, Node.js, Express, MongoDB Atlas, JWT, NewsAPI, and RSS
- [Live demo](https://newshub-django.vercel.app)
- [GitHub repository](https://github.com/JASWANTH1726/newshub)

### Vehicle Management System

A browser-based tool for vehicle, maintenance, and fuel records, with vehicle filtering and JSON import/export. Data is stored in the browser's LocalStorage.

- Stack: HTML, CSS, JavaScript, and LocalStorage
- [Live demo](https://jaswanth1726.github.io/vehicle-management-system/)
- [GitHub repository](https://github.com/JASWANTH1726/vehicle-management-system)

### Skribbl Clone

A real-time multiplayer drawing and guessing game with rooms, timed rounds, hints, and synchronized drawing/game state.

- Stack: React, TypeScript, Vite, Tailwind CSS, Node.js, Express, Socket.IO, and Canvas
- [Live demo](https://skribbl-clone-1c9b.onrender.com)
- [GitHub repository](https://github.com/JASWANTH1726/skribbl-clone)

## Resume and certificates

- `assets/resume.pdf` is the portfolio download and preview file; `resume-source.html` is its editable source.
- The Bluestock certificate preview is `assets/BFDA103575.jpg`.
- Other certifications are listed in the portfolio's Certifications section; no verification links are fabricated.

## Preview locally

From the repository root, start a simple static server:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in a browser. Alternatively, open `index.html` directly. The page uses relative paths for its CSS, JavaScript, favicon, resume, and images.

## Student Link Manager local setup

Use Python 3.10 or later:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `FLASK_SECRET_KEY` in `.env` to a new random value before using the backend beyond local development. Generate one with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the local development server with:

```powershell
python run_url_shortener.py
```

`DATABASE_URL` defaults to SQLite in Flask's instance directory. In production, configure a persistent database or persistent disk, `APP_ENV=production`, `PUBLIC_BASE_URL` as the public HTTPS origin, and `ALLOWED_REDIRECT_HOSTS` as a comma-separated list of exact permitted hostnames. The Procfile runs the app with Waitress; it is not used by Netlify's static portfolio deployment.

Run the focused backend tests with:

```powershell
python -m unittest discover -s tests -v
```

## Netlify deployment

The existing static portfolio is hosted at <https://charming-stardust-a081e4.netlify.app/>. The repository root contains `index.html`, so no build command is required and the publish directory is the repository root.

1. In Netlify, open the existing site and check **Site configuration → Build & deploy** to see whether it is connected to this GitHub repository.
2. If Git-connected, review the deploy branch and publish settings, then push the reviewed changes to that branch to trigger a deploy.
3. If it is a manual deploy, open the site's **Deploys** page and upload the repository root (the folder containing `index.html`).
4. Wait for the deploy to finish and verify the site URL, images, resume, and navigation.

Netlify serves the portfolio as static files; it will not execute `run_url_shortener.py`, create short links, or provide a Flask API. Deploy that backend separately to a Python-capable host and configure its environment there.

## Security

- Keep real credentials in environment variables or a host's secret manager. `.env` and local database files are ignored by Git; `.env.example` contains placeholders only.
- The ngrok authentication token formerly embedded in the notebook was revoked and rotated. Use the replacement only through secure environment configuration; never commit it.
- The old token remains in existing Git history; it is revoked, and no history rewrite has been performed. The current notebook and the notebook served by the existing Netlify site were checked for hard-coded ngrok authentication patterns.
- The URL shortener validates HTTP(S) destinations, rejects local/private IP destinations and embedded credentials, and requires a host allowlist in production.

## Deployment status

The existing Netlify site is live, but the latest local portfolio changes have not been deployed. Netlify CLI and deployment credentials are not configured in this workspace.
