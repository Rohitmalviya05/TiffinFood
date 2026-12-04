# TiffinConnect — Improvement Design & Roadmap

Goal: login page se lekar andar ke saare pages tak ek poora, reliable, sundar app. Pehle current state ki audit, phir target design, phir phase-wise kaam.

---

## 1. Current State Audit (code padhkar mila)

### 1.1 Bugs / Broken flows
| # | Problem | Kahan |
|---|---|---|
| B1 | **Route guards nahi hain.** Logged-out user `explore`/`subscriptions`/`detail` khol sakta hai; student "Register Kitchen" dabaye to provider view me jaata hai; `currentUser` null hone par `checkProviderStatus` crash/redirect karta hai. | `routeTo()`, `checkProviderStatus()` |
| B2 | **Refresh = Home.** URL hash/history nahi, isliye back button aur refresh kaam nahi karte. | `routeTo()` |
| B3 | **Fetch errors ignore hote hain.** Subscription fail ho to koi message nahi (`res.ok` ka else nahi). Session expire (401) handle nahi. | `confirmSubscriptionBtn`, sab `fetch` |
| B4 | **Hindi toggle almost kaam nahi karta.** `TRANSLATIONS` bana hai par `index.html` me `data-i18n` attributes hain hi nahi; dynamic strings (Found X kitchens, Address, Cancel) hardcoded English. | `index.html`, `app.js` |
| B5 | **Provider ka phone number nahi** — WhatsApp button sab jagah hardcoded `919999999999` par jaata hai. | `viewKitchenDetails`, subs list |
| B6 | **Kitchen edit nahi ho sakti.** Backend update support karta hai par UI me edit entry nahi; image upload nahi (hamesha default photo). | onboarding |
| B7 | **Meal-slot filter me sirf ek checkbox kaam karta hai** (`else if` chain). City filter locality substring pe chalta hai. | `renderExploreGrid()` |
| B8 | **Duplicate subscription** same kitchen me ban sakti hai; subscription me start date / created_at nahi. | `app.py` |
| B9 | **Pricing model ajeeb**: har skipped slot −₹130 flat, floor ₹1200 (kabhi base price se zyada ho sakta hai). Kitchen price se related nahi. | `calculateCustomSubscriptionPrice`, `compute_price` |
| B10 | `index.html` ka error handler `/browser-error-log` ko call karta hai jo exist hi nahi karta (404 noise). | `index.html` head |
| B11 | `GET /api/services` **har provider ka email sabko dikhata hai**, aur provider dashboard isi se apni kitchen dhundta hai. Privacy leak + inefficient. | `app.py`, `checkProviderStatus` |

### 1.2 Security (frontend)
* **XSS:** `kitchen name`, `description`, `address`, `email` sab `innerHTML` me bina escape ke jaate hain. Koi bhi provider/student `<img onerror=...>` daal kar dusron ka session chala sakta hai. `onclick="promptUpdateAddress(id,'${address}')"` apostrophe par toot jaata hai. **Sabse pehle fix karna hai.**

### 1.3 Honesty / content
* Home page par **nakli claims**: "120 FSSAI verified kitchens", "2,800 students", "4.8 rating", nakli testimonials, nakli "Last 6 months" revenue chart (current revenue × fixed multipliers, labels Feb–Jul hardcoded). Real launch se pehle hatao ya real data se replace karo.
* Rating koi review system se nahi aati (default 4.5).

### 1.4 Design consistency
* Naam teen jagah alag: TiffinConnect (UI), TiffinFood (README/JS/Capacitor). Ek naam chuno.
* HTML me orange (`#FF6B35`) inline styles/theme-color/chart colors hain jabki CSS green organic theme hai. Inline `style=""` bahut zyada hai — theme badalna mushkil.
* `maximum-scale=1, user-scalable=no` accessibility ke liye bura hai. Clickable `div`s (keyboard se nahi chalte), kai inputs par label nahi.
* FontAwesome + Chart.js CDN par depend — offline / Capacitor me fail hoga.

---

## 2. Target Product Design

### 2.1 Users
* **Student** (hostel/PG, JEE/NEET/CA): kitchen dhundna → plan banana → subscribe → track/manage.
* **Provider** (tiffin center): kitchen list karna → menu chalana → students aur deliveries manage karna.

### 2.2 Screen map
```
Splash → (session check)
 ├─ Logged out:  Landing  →  Auth (Login | Register[role])  →  Explore (read-only) → Kitchen Detail (login to subscribe)
 ├─ Student:     Explore → Kitchen Detail → Checkout → My Subscriptions → Subscription Detail → Profile
 └─ Provider:    Onboarding (first time) → Dashboard [Overview | Menu | Students | Deliveries] → Kitchen Profile (edit) → Profile
```

### 2.3 Navigation rules (router)
* Hash routes: `#/home`, `#/login`, `#/explore`, `#/kitchen/12`, `#/subs`, `#/provider/menu`, `#/onboard`.
* Guard table:

| Route | Logged out | Student | Provider |
|---|---|---|---|
| home, explore, kitchen/:id | ✅ | ✅ | ✅ (read-only) |
| login/register | ✅ | → explore | → dashboard |
| subs, checkout | → login (return-to) | ✅ | → dashboard |
| provider/*, onboard | → login | → explore | ✅ (onboard sirf agar kitchen nahi) |

* Login ke baad **return-to** (jo page maanga tha wahin wapas).
* Back/forward aur refresh sahi kaam karein.

### 2.4 Login / Register UX
* Inline validation (email format, password ≥ 6, strength hint), show/hide password, loading state on button, double-submit block.
* Error messages field ke neeche, sirf toast nahi.
* Register me role card (Student / Tiffin Center), provider ke liye **phone number** required (WhatsApp ke liye).
* Demo credentials hint sirf development me dikhao (`/api/config` ya build flag).
* "Forgot password": phase 2 (email service chahiye) — tab tak "contact support".
* Login rate-limit (5 galat attempts → 1 min lock).

### 2.5 Student flow
1. **Explore:** search, city, budget, veg/non-veg, multi meal-slot filter, sort (rating / price / nearest), empty + skeleton + error states, filters URL me save.
2. **Kitchen detail:** gallery, rating + reviews, weekly menu, delivery area, provider phone → WhatsApp (real number), customizer, live price.
3. **Checkout:** summary, start date, address (saved addresses), confirm. (Payment: phase 4 — UPI/Razorpay; pehle "pay on delivery / pay kitchen directly" label.)
4. **My Subscriptions:** active/paused/cancelled tabs, address edit, **pause/resume**, cancel with confirm, next delivery.
5. **Reviews:** subscription ke baad rating + comment (isse nakli rating hatti hai).

### 2.6 Provider flow
1. **Onboarding:** kitchen details + image upload + phone + delivery areas + meal slots.
2. **Overview:** real stats (subscribers, monthly revenue, aaj ki deliveries), real chart (subscription `created_at` se), pending requests.
3. **Menu planner:** day × slot grid, inline edit (abhi sirf add/delete), copy-day-to-day.
4. **Students:** list, address, meals, search, WhatsApp, export CSV.
5. **Deliveries (aaj):** "aaj kya banana hai" — slot-wise count + address list; delivered tick.
6. **Kitchen profile edit**, open/closed toggle.

### 2.7 Pricing (decide karo)
Current flat ₹130 skip-deduction hatao. Proposal:
`per_meal = price / (served_slots_per_week × 4)`; student ka monthly = `per_meal × chosen_slots_per_week × 4`. Provider apna price per full plan set kare, skip ka discount automatic aur fair. Server hi compute kare (already hai) — bas formula badlo, client sirf preview dikhaye.

### 2.8 Visual design system
* Ek source of truth: **CSS variables** (colors, spacing, radius, shadow, type scale) — inline `style=""` hatao, utility classes banao.
* Theme: green organic (current CSS) — orange inline sab hatao, chart colors bhi tokens se.
* Components: Button (primary/secondary/danger/loading), Input (label, error, hint), Card, Badge, Modal/Bottom-sheet, Toast, Empty state, Skeleton, Tabs.
* Mobile-first, 44px touch targets, `user-scalable` allow, focus rings, real `<button>`/`<a>`, aria-labels, contrast ≥ 4.5:1, `prefers-reduced-motion`.

---

## 3. Technical Design

### 3.1 Frontend structure (vanilla JS rakhte hue, modules me tod do)
```
js/
  api.js        // fetch wrapper: JSON, 401 -> login, errors -> toast, loading
  router.js     // hash router + guards + return-to
  state.js      // currentUser, filters
  ui.js         // esc(), toast, modal, skeleton helpers
  i18n.js       // t(key), data-i18n apply, plural
  views/{home,auth,explore,kitchen,checkout,subs,provider,onboard,profile}.js
```
* **`esc()` helper** har dynamic string par; `onclick="..."` ki jagah event delegation + `data-id`.
* Agar baad me app bada ho to React/Vite migrate kar sakte ho — par pehle isi structure me stabilize karo (Capacitor ke liye bhi simple rehta hai).

### 3.2 Backend/API additions
| Endpoint | Kaam |
|---|---|
| `GET /api/me/kitchen` | Provider ki apni kitchen (B11 fix); `/api/services` se `provider_email` hatao |
| `PUT /api/kitchen` | Edit profile (phone, image, areas, open/closed) |
| `POST /api/upload` | Kitchen image upload (size/type limit) |
| `POST /api/subscriptions/{id}/pause` `/resume` | Pause/resume |
| `GET /api/provider/deliveries?date=` | Aaj ki delivery list |
| `POST/GET /api/reviews` | Subscription ke baad review; rating avg compute |
| `POST /api/auth/change-password` | Password badalna |
| `GET /api/services?sort=&page=` | Sort + pagination |

### 3.3 Data model changes
* `users`: + `name`, `phone`, `created_at`
* `services`: + `phone`, `delivery_areas`, `is_open`, `city`, `rating_count`
* `subscriptions`: + `start_date`, `created_at`, `status` ∈ active/paused/cancelled, `UNIQUE(student_email, service_id)` jahan status active
* new `reviews(id, subscription_id, rating, comment, created_at)`
* Foreign keys ON, indexes (`subscriptions.service_id`, `student_email`), **schema migrations** (abhi sirf `CREATE IF NOT EXISTS`).
* SQLite → production me Postgres (Render SQLite redeploy par data kho deta hai).

### 3.4 Quality
* Backend tests (pytest + Flask test client): auth, ownership, pricing, guards.
* Frontend smoke tests (Playwright): login → explore → subscribe → cancel; provider onboard → add menu.
* Fonts/icons/Chart.js local bundle karo (offline + Capacitor).

---

## 4. Phased Roadmap

| Phase | Kya | Result |
|---|---|---|
| **0 — Safai (1–2 din)** | `esc()` se XSS fix, naam ek karo, nakli stats/testimonials/chart hatao, `/browser-error-log` hatao, `user-scalable` fix, `provider_email` leak band | Safe aur honest base |
| **1 — Auth + Router (2–3 din)** | Hash router + guards + return-to, `api()` wrapper (401/error handling), naya login/register UX + validation, role-based redirect, logout everywhere, rate-limit | Login se andar tak poora flow sahi |
| **2 — Student (3–4 din)** | Explore filters fix + sort, kitchen detail (real phone), checkout + start date, subs pause/resume/cancel, naya pricing formula, empty/error/loading states | Student end-to-end complete |
| **3 — Provider (3–4 din)** | Onboarding with phone+image, kitchen edit, menu inline edit, real stats/chart, today's deliveries, students search/export | Provider end-to-end complete |
| **4 — Trust & Money** | Reviews/ratings, UPI/Razorpay payments, notifications (WhatsApp/email), forgot password | Real launch ready |
| **5 — Polish & Ship** | Full i18n (EN/HI), accessibility pass, design tokens cleanup, tests, Postgres, PWA/Capacitor build, deploy | Production |

---

## 5. Acceptance Checklist (har phase ke baad)
- [ ] Logged-out user protected page nahi khol sakta; login ke baad wahin wapas aata hai.
- [ ] Refresh aur back button har page par sahi.
- [ ] Koi user-input bina escape ke `innerHTML` me nahi.
- [ ] Har network failure par user ko samajh aane wala message + retry.
- [ ] Student sirf apni subscription badal sakta hai; provider sirf apni kitchen/students dekhta hai.
- [ ] Hindi toggle poore app ko badalta hai.
- [ ] Mobile (360px) aur desktop dono par koi horizontal scroll nahi; keyboard se poora flow chalta hai.
- [ ] Koi hardcoded/nakli number real data ki tarah nahi dikhta.

---

## 6. Decisions chahiye (aapse)
1. **Naam:** TiffinConnect ya TiffinFood?
2. **Payments:** abhi chahiye (UPI/Razorpay) ya pehle "kitchen ko directly pay" chalega?
3. **Provider phone:** register me mandatory kar dein (WhatsApp ke liye zaroori)?
4. **Pricing formula:** section 2.7 wala per-meal model theek hai?
5. **Stack:** vanilla JS modules me hi rahein ya React/Vite me migrate karein?
