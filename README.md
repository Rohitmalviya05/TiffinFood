# 🍱 TiffinFood

TiffinFood is a mobile-first web application and native mobile app (powered by Capacitor) designed to digitize tiffin services and delivery networks for coaching hub students and hostelers in cities like Indore and Kota.

The application features a clean, high-contrast **Crimson Red & Venice Blue** visual theme matching the brand logo. It operates in both a local sandboxed sandbox (Offline SQLite mode) and real-time cloud database mode (Firebase).

---

## ✨ Key Features

* **🎓 Student Dashboard & Search Feed:**
  * Explore verified local home kitchens and mess services.
  * Search by coaching institute hubs, keywords, price, or diet preferences.
  * Dynamically calculate monthly charges depending on selected weekly slots.
  * Interactive food customization: Veg Only, Non-Veg, or Mixed menu badges.
* **👩‍🍳 Tiffin Provider Portal:**
  * List kitchen location, pricing, description, and custom tags.
  * Set up and modify daily breakfast, lunch, and dinner menus.
  * Track active subscribers, coordinate logistics, and contact clients via one-click WhatsApp integration.
  * Track monthly revenues and daily deliveries counts.
* **📱 Native Mobile Integration:**
  * Ready to compile into a native Android `.apk` or iOS app bundle using Capacitor.

---

## 🛠️ Quick Start (Local Run)

Since the app runs as a client-side single-page app, you can test it locally in seconds:

1. Open your terminal in the project directory and run a local server:
   ```bash
   python -m http.server 8000
   ```
2. Open your browser and navigate to **`http://localhost:8000`**.

---

## 🚀 Pre-seeded Demo Accounts

For quick validation and testing without manual registration, the local database automatically seeds the following credentials:

* **Student Account:**
  * **Email:** `student@gmail.com`
  * **Password:** `password`
* **Kitchen Provider Account:**
  * **Email:** `provider@gmail.com`
  * **Password:** `password`

---

## 📦 File Structure

```text
tiffin-connect/
├── assets/                     # App icon, splash icon, and graphic banners
├── .gitignore                  # Git exclusions for builds and node modules
├── app.js                      # Core JS SPA router, engine, and database logic
├── capacitor.config.json       # Mobile application settings wrapper
├── index.html                  # Main SPA HTML structure
├── package.json                # Project dependencies (Capacitor CLI & Android)
├── README.md                   # This project guide documentation
└── style.css                   # Custom theme styling & layout definitions
```

---

## 🌐 Deploying & Updates

For detailed deployment methods (such as hosting on Netlify/Firebase or building native Android `.apk` installers in Android Studio), refer to the step-by-step instructions.
