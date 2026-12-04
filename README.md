# 🍱 TiffinFood

TiffinFood is a mobile-first tiffin and mess-service marketplace for coaching-hub students and hostelers in cities like Indore and Kota. It is a Flask + SQLite backend serving a vanilla-JS single-page app, with an optional Capacitor wrapper for Android.

The UI uses a light green, organic theme and supports English and Hindi.

---

## ✨ Key Features

* **🎓 Student side**
  * Browse verified home kitchens and mess services; filter by locality, price, veg / non-veg and meal slot.
  * Customize a weekly menu (skip meal slots) and see the monthly price update live.
  * Subscribe with a delivery address, update the address, or cancel from the subscriptions board.
* **👩‍🍳 Provider side**
  * Onboard a kitchen: name, locality, price, description, food preference, meal slots.
  * Edit the weekly breakfast / lunch / dinner menu.
  * View active subscribers and revenue, and contact students via WhatsApp.

---

## 🛠️ Quick Start

Requires Python 3.9+.

```bash
pip install -r requirements.txt
python app.py
```

Open **http://localhost:8000**. The SQLite database (`tiffinfood.db`) is created and seeded on first start.

> Opening `index.html` directly or using `python -m http.server` will not work: the app needs the Flask API.

### Configuration (environment variables)

| Variable | Purpose |
|---|---|
| `SECRET_KEY` | Session signing key. **Set this in production.** If unset, a random key is generated at startup (sessions reset on restart). |
| `COOKIE_SECURE=1` | Mark the session cookie `Secure`. Set when serving over HTTPS. |
| `PORT` | Port to listen on (default `8000`). |
| `FLASK_ENV=development` | Enables Flask debug mode. |

---

## 🚀 Demo Accounts

Seeded on first run (password for all: `password`):

| Role | Email |
|---|---|
| Student | `student@gmail.com` |
| Provider | `provider@gmail.com`, `kotamess@gmail.com`, `tadka@gmail.com` |

---

## 🔒 Security Notes

* Passwords are stored hashed (Werkzeug). Legacy plaintext rows are migrated automatically on startup.
* Subscription price is computed on the server; any client-supplied price is ignored.
* Users can only change or cancel their own subscriptions.
* Registration accepts only the `student` and `provider` roles, with a 6-character minimum password.
* State-changing API calls require a JSON body, and session cookies are `HttpOnly` and `SameSite=Lax`.
* Not yet implemented: login rate limiting and full CSRF tokens. Change the demo passwords before any public deployment.

---

## 📦 File Structure

```text
tiffin-connect/
├── assets/                 # Food photos and app icons
├── app.py                  # Flask API, SQLite schema, seed data, static file serving
├── app.js                  # SPA router, views, customizer, dashboards
├── index.html              # SPA markup
├── style.css               # Theme and layout
├── requirements.txt        # Python dependencies
├── Procfile                # gunicorn entry for Render/Heroku-style hosts
├── package.json            # Capacitor dependencies
├── capacitor.config.json   # Capacitor settings
└── README.md
```

---

## 🌐 Deployment

* **Web:** deploy `app.py` with gunicorn (`Procfile`). Set `SECRET_KEY` and `COOKIE_SECURE=1`. SQLite lives on local disk, so use a persistent volume or move to a hosted database if data must survive redeploys.
* **Android (Capacitor):** the app calls relative `/api/...` URLs and `webDir` is `"."`, which would bundle backend files. Before building an APK, point the API calls at your deployed server URL and use a dedicated web directory.
