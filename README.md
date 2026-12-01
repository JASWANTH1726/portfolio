# Jaswanth Portfolio

A responsive personal portfolio for Buddha Jaswanth Jai, a Computer Science Engineering student specializing in AI and Machine Learning. The site presents his profile, skills, internship experience, projects, certifications, resume, and contact links.

## Technology

- Frontend: React, TypeScript, Vite, Three.js, React Three Fiber, Drei, GSAP, and Zustand
- Student Link Manager backend: Python 3.10+, Flask, Flask-SQLAlchemy, and SQLite
- Hosting: static frontend on Netlify; Flask backend on PythonAnywhere
- Current portfolio URL: <https://charming-stardust-a081e4.netlify.app/>

## Project structure

```text
.
├── index.html                   # Vite entry point and site metadata
├── src/
│   ├── App.tsx                  # React application
│   ├── components/              # Accessible portfolio UI
│   ├── world/                   # Three.js city and environment
│   ├── player/                  # Character, movement, and rig
│   ├── camera/                  # Camera presets and transitions
│   ├── interactions/            # Districts, map, and game interactions
│   └── data/                    # Existing portfolio content
├── public/
│   └── models/character/        # Runtime GLB and reference images
├── models/character-source/     # Blender source model (not published by Vite)
├── scripts/build_character.py   # Character export helper
├── netlify.toml                 # Vite build and publish settings
├── package.json                 # Frontend dependencies and scripts
├── resume-source.html           # Editable resume source
├── assets/
│   ├── favicon.svg
│   ├── profile.jpg
│   ├── resume.pdf
│   └── CodeAlpha_project        # Student Link Manager notebook
├── run_url_shortener.py         # Separate Flask backend
├── requirements.txt             # Backend and notebook dependencies
├── .env.example                 # Environment variable names/placeholders
├── Procfile                     # Waitress start command for backend hosting
└── tests/
    └── test_url_shortener.py    # Focused backend tests
```

**Privacy:** files under `public/` are copied into `dist/` and are publicly downloadable after deployment. The character reference photographs currently under `public/models/character/references/` will therefore be public; move them outside `public/` before deployment if they should remain private.

## Projects

### Student Link Manager & URL Shortener

A Flask application that creates six-character short links, stores destinations in SQLite, reuses existing links for duplicate URLs, and redirects by short code. The app source is in `run_url_shortener.py`; the CodeAlpha notebook is in `assets/CodeAlpha_project`.

- Stack: Python, Flask, Flask-SQLAlchemy, SQLite, and Jinja
- [GitHub repository](https://github.com/JASWANTH1726/CodeAlpha_projectname)
- [Live URL shortener](https://jaswanthjai.pythonanywhere.com/)
- The backend is a standalone form and is not currently wired to the portfolio's URL-shortener interface.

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
- Other certifications are listed in the portfolio's Certifications section; no verification links are fabricated.

## Preview locally

From the repository root:

```sh
npm ci
npm run dev
```

For a production build and local production preview:

```sh
npm run build
npm run preview
```

The static frontend is rooted at `/`; it does not currently use client-side URL routes.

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

`DATABASE_URL` defaults to SQLite in Flask's instance directory. In production, configure a persistent database or persistent disk, `APP_ENV=production`, `PUBLIC_BASE_URL` as the public HTTPS origin, and `ALLOWED_REDIRECT_HOSTS` as a comma-separated list of exact permitted hostnames. The PythonAnywhere WSGI configuration imports `run_url_shortener:app` using the `/home/jaswanthjai/.virtualenvs/url-shortener` virtualenv and stores SQLite data under `/home/jaswanthjai/url-shortener-data/`. Its production environment file and generated secret are kept outside the repository. The Procfile runs the app with Waitress; it is not used by Netlify's static portfolio deployment.

The `.env.example` allowlist is limited to exact portfolio and live-demo hostnames verified during deployment setup. Update it deliberately when project destinations change; subdomains are not wildcarded.

PythonAnywhere's free web app requires a monthly login and renewal; its free-tier usage limits and hosting terms mean uptime is not guaranteed permanently.

Run the focused backend tests with:

```powershell
python -m unittest discover -s tests -v
```

## Deployment

The portfolio frontend is live on Netlify at <https://charming-stardust-a081e4.netlify.app/>. Its build settings in `netlify.toml` are:

- Build command: `npm run build`
- Publish directory: `dist`

Use a Netlify Deploy Preview to verify future frontend changes before publishing them to production.

The current frontend has no client-side routes, so it does not require an SPA fallback redirect. Its asset URLs use the domain root; deploying under a URL subpath would require changing the Vite base and asset paths.

Netlify serves the portfolio as static files and does not execute `run_url_shortener.py`; the separate Flask backend is hosted at <https://jaswanthjai.pythonanywhere.com/>.

## Security

- Keep real credentials in environment variables or a host's secret manager. `.env` and local database files are ignored by Git; `.env.example` contains placeholders only.
- The ngrok authentication token formerly embedded in the notebook was revoked and rotated. Use the replacement only through secure environment configuration; never commit it.
- The old token remains in existing Git history; it is revoked, and no history rewrite has been performed. The current notebook and the notebook served by the existing Netlify site were checked for hard-coded ngrok authentication patterns.
- The URL shortener validates HTTP(S) destinations, rejects local/private IP destinations and embedded credentials, and requires a host allowlist in production.

## Deployment status

- Frontend: <https://charming-stardust-a081e4.netlify.app/>
- Flask backend: <https://jaswanthjai.pythonanywhere.com/>
- Backend verified on 2026-12-01: form loads, allowed URLs create and redirect, unlisted hosts are rejected, and saved links persist after a web-app reload.
- PythonAnywhere free-tier web apps require a monthly keep-alive renewal and are not guaranteed permanent.
