# 🍱 TiffinFood

TiffinFood is a mobile-first tiffin and mess-service marketplace for coaching-hub students and hostelers in cities like Indore and Kota. It is a Flask + SQLite backend serving a vanilla-JS (ES modules) single-page app, with an optional Capacitor wrapper for Android. The UI is available in English and Hindi.

---

## ✨ Features

* **Students**
  * Browse kitchens; search, filter (city, budget, veg / non-veg, meal slots) and sort. Filters live in the URL, so refresh and back/forward work.
  * Build a weekly plan by toggling meals. **Price is proportional to the meals chosen** (full plan = the kitchen's price).
  * Subscribe with a start date and delivery address; **pause, resume**, change address or cancel from *My Subscriptions*.
* **Providers**
  * Set up and edit a kitchen: photo upload, WhatsApp number, price, meal slots, open/closed switch.
  * Dashboard: real subscriber, revenue and delivery numbers, a 6-month revenue chart, **today's deliveries** per meal slot, inline menu editor (with copy-day), student list with search and CSV export.
* **Accounts:** login / register with validation, return-to-page after login, role-based route guards, profile page (phone, change password).

---

## 🛠️ Quick Start

Requires Python 3.9+.

```bash
pip install -r requirements.txt
DEMO_MODE=1 python app.py      # Windows PowerShell: $env:DEMO_MODE=1; python app.py
```

Open **http://localhost:8000**. The SQLite database (`tiffinfood.db`) is created and migrated on first start. With `DEMO_MODE=1` it is also seeded with demo accounts and kitchens; without it the database starts empty (use this for production).

> Opening `index.html` directly will not work: the app needs the Flask API.

### Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Session signing key. **Set this in production.** If unset, a random key is generated at startup (sessions reset on restart). |
| `COOKIE_SECURE=1` | Mark the session cookie `Secure`. Set when serving over HTTPS. |
| `DEMO_MODE=1` | Seed demo accounts/kitchens on an empty database and show the demo-login hint (on automatically with `FLASK_ENV=development`). **Never set on a public deployment.** |
| `PURGE_DEMO=1` | One-off cleanup: on startup, delete the built-in demo accounts (and their kitchens/subscriptions) that still use the default password. Remove the variable afterwards. |
| `DATA_DIR` | Folder for `tiffinfood.db` and `uploads/` (default: the project folder). Set to your persistent-disk mount path in production. |
| `PORT` | Port to listen on (default `8000`). |
| `FLASK_ENV=development` | Enables Flask debug mode. |

---

## 🚀 Demo Accounts

Only created when `DEMO_MODE=1` (password for all: `password`).

| Role | Email |
|---|---|
| Student | `student@gmail.com` |
| Provider | `provider@gmail.com`, `kotamess@gmail.com`, `tadka@gmail.com` |

Seeded kitchens have no WhatsApp number; providers add theirs from *Edit kitchen*.

---

## 🧪 Tests

```bash
pip install pytest
python -m pytest -q
```

Backend tests cover auth, rate limiting, pricing, subscription ownership and lifecycle, provider access, uploads and the privacy of the services API.

---

## 🔒 Security Notes

* Passwords are hashed (Werkzeug); legacy plaintext rows are migrated on startup. Login is rate-limited (5 failures → 60 s lock per IP + email).
* Prices are computed on the server; users can only change their own subscriptions; providers only see their own kitchen and students. Provider emails are never exposed by the public API.
* All user-generated text is escaped before it is rendered; uploads are validated by file signature (JPG / PNG / WEBP, max 3 MB) and stored under random names.
* State-changing API calls require JSON (or an `X-Requested-With` header for uploads); session cookies are `HttpOnly` and `SameSite=Lax`.
* Not yet implemented: full CSRF tokens, forgot-password by email, online payments.

---

## 📦 File Structure

```text
tiffin-connect/
├── app.py                  # Flask API, SQLite schema + migrations, seed data
├── index.html              # SPA markup (all views)
├── style.css               # Theme and layout
├── js/
│   ├── main.js             # Entry point, global actions
│   ├── router.js           # Hash router, role guards, return-to
│   ├── core.js             # API client, escaping, toast/modal, helpers
│   ├── i18n.js             # English / Hindi strings
│   ├── auth.js             # Login, register, session, profile
│   ├── student.js          # Home, explore, kitchen detail, subscriptions
│   └── provider.js         # Kitchen setup, dashboard, menu, students
├── tests/test_api.py       # Backend tests
├── assets/                 # Photos and icons
├── uploads/                # Provider-uploaded photos (created at runtime, not tracked)
├── requirements.txt, Procfile
├── package.json, capacitor.config.json
├── DESIGN.md               # Audit, design and roadmap
└── README.md
```

### Translations

Add strings to **both** `EN` and `HI` in `js/i18n.js`. Static text uses `data-i18n="key"` in `index.html`; dynamic text uses `t('key', { vars })`.

---

## 🌐 Deployment

* **Web (Render):** deploy `app.py` with gunicorn (`Procfile`) and set `SECRET_KEY` and `COOKIE_SECURE=1`. Render's disk is wiped on every deploy, so to keep data:
  1. Use a paid instance and add a **Disk** (Service → Disks) mounted at `/var/data`.
  2. Set the environment variable `DATA_DIR=/var/data`.
  3. Redeploy. The database and uploads now live on the disk and survive deploys. (A service with a disk runs a single instance, so keep gunicorn at one worker.)
* **Android (Capacitor):** the app calls relative `/api/...` URLs and `webDir` is `"."`, which would bundle backend files. Before building an APK, point the API calls at your deployed server URL and use a dedicated web directory.
