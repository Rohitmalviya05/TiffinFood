import sqlite3
import json
import os
import re
import time
import secrets
import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from flask import Flask, request, jsonify, session, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# Where the database and uploaded photos live. On Render, attach a persistent disk and set
# DATA_DIR to its mount path (e.g. /var/data) so data survives deploys.
DATA_DIR = os.environ.get('DATA_DIR') or BASE_DIR
UPLOAD_DIR = os.path.join(DATA_DIR, 'uploads')
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = Flask(__name__, static_folder=None)
# Use SECRET_KEY from the environment; otherwise generate a random per-process key
# (sessions then reset on restart, which is safe, but set SECRET_KEY in production).
app.secret_key = os.environ.get('SECRET_KEY') or secrets.token_hex(32)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=os.environ.get('COOKIE_SECURE') == '1',  # set COOKIE_SECURE=1 behind HTTPS
    MAX_CONTENT_LENGTH=3 * 1024 * 1024,
)

ALLOWED_ROLES = {'student', 'provider'}
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
SLOTS = ["breakfast", "lunch", "dinner"]
DATABASE = os.path.join(DATA_DIR, 'tiffinfood.db')
DEMO_MODE = os.environ.get('DEMO_MODE', '1' if os.environ.get('FLASK_ENV') == 'development' else '0') == '1'

EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
IMAGE_RE = re.compile(r'^(assets/[\w.-]+|uploads/[a-f0-9]{32}\.(jpg|png|webp))$')


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# ---------------------------------------------------------------- helpers
@app.before_request
def csrf_guard():
    # SameSite cookies already block most cross-site writes; additionally require JSON
    # (or a custom header for uploads), which a cross-site HTML form cannot send.
    if request.method in ('POST', 'PUT', 'DELETE') and request.path.startswith('/api/'):
        if request.path == '/api/upload':
            if request.headers.get('X-Requested-With') != 'XMLHttpRequest':
                return jsonify({"success": False, "message": "Bad request."}), 400
        elif not request.is_json:
            return jsonify({"success": False, "message": "JSON body required."}), 415


@app.after_request
def security_headers(resp):
    resp.headers['X-Content-Type-Options'] = 'nosniff'
    resp.headers['Referrer-Policy'] = 'same-origin'
    if request.path.startswith('/api/'):
        resp.headers['Cache-Control'] = 'no-store'
    return resp


def json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def err(message, status=400):
    return jsonify({"success": False, "message": message}), status


def require_role(role=None):
    """Return an error response if the caller is not logged in (or lacks the role)."""
    if 'user_email' not in session:
        return err("Please log in to continue.", 401)
    if role and session.get('user_role') != role:
        return err("You do not have access to this action.", 403)
    return None


def normalize_phone(raw):
    digits = re.sub(r'\D', '', str(raw or ''))
    if len(digits) == 10:
        digits = '91' + digits
    if not 11 <= len(digits) <= 13:
        return None
    return digits


def served_slots(meals_list):
    text = (meals_list or '').lower()
    return [s for s in SLOTS if s in text]


def clean_meals(meals, served):
    meals = meals if isinstance(meals, dict) else {}
    out = {}
    for day in DAYS:
        day_meals = meals.get(day) if isinstance(meals.get(day), dict) else {}
        out[day] = {slot: bool(day_meals.get(slot)) for slot in served}
    return out


def compute_price(base_price, meals, served):
    """Monthly price is proportional to the meal slots chosen per week.

    Full plan (every served slot, all 7 days) costs the kitchen's base price.
    """
    total = len(served) * 7
    chosen = sum(1 for d in meals.values() for v in d.values() if v)
    if total == 0 or chosen == 0:
        return 0
    return int(round(base_price * chosen / total))


def public_service(row):
    s = dict(row)
    s.pop('provider_email', None)
    s['weekly_menu'] = json.loads(s['weekly_menu'] or '{}')
    s['is_open'] = bool(s.get('is_open', 1))
    s['phone'] = s.get('phone') or ''
    return s


def add_column(cursor, table, column, ddl):
    cursor.execute(f"PRAGMA table_info({table})")
    if column not in [r[1] for r in cursor.fetchall()]:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}")


def init_db():
    with sqlite3.connect(DATABASE) as conn:
        cursor = conn.cursor()

        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS services (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider_email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                rating REAL DEFAULT 4.5,
                locality TEXT NOT NULL,
                price INTEGER NOT NULL,
                description TEXT,
                preference TEXT NOT NULL,
                image TEXT,
                meals_list TEXT,
                weekly_menu TEXT,
                latitude REAL,
                longitude REAL
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS subscriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_email TEXT NOT NULL,
                service_id INTEGER NOT NULL,
                price INTEGER NOT NULL,
                meals TEXT NOT NULL,
                address TEXT NOT NULL,
                status TEXT DEFAULT 'active'
            )
        ''')

        # Lightweight migrations for databases created by older versions
        add_column(cursor, 'users', 'phone', "TEXT DEFAULT ''")
        add_column(cursor, 'users', 'created_at', "TEXT")
        add_column(cursor, 'services', 'phone', "TEXT DEFAULT ''")
        add_column(cursor, 'services', 'is_open', "INTEGER DEFAULT 1")
        add_column(cursor, 'subscriptions', 'start_date', "TEXT")
        add_column(cursor, 'subscriptions', 'created_at', "TEXT")
        add_column(cursor, 'subscriptions', 'cancelled_at', "TEXT")
        today = datetime.date.today().isoformat()
        cursor.execute("UPDATE subscriptions SET created_at = ? WHERE created_at IS NULL", (today,))
        cursor.execute("UPDATE subscriptions SET start_date = created_at WHERE start_date IS NULL")
        cursor.execute("UPDATE subscriptions SET cancelled_at = ? WHERE status = 'cancelled' AND cancelled_at IS NULL", (today,))
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_subs_service ON subscriptions(service_id)")
        cursor.execute("CREATE INDEX IF NOT EXISTS idx_subs_student ON subscriptions(student_email)")
        conn.commit()

        # Migrate any legacy plaintext passwords to hashes
        cursor.execute("SELECT id, password FROM users")
        for uid, pw in cursor.fetchall():
            if not pw.startswith(('scrypt:', 'pbkdf2:')):
                cursor.execute("UPDATE users SET password = ? WHERE id = ?", (generate_password_hash(pw), uid))
        conn.commit()

        # --- SEEDING DEFAULT USERS & KITCHENS ---
        # Demo accounts/kitchens are only seeded when DEMO_MODE is on (never on a public deployment).
        cursor.execute("SELECT COUNT(*) FROM users")
        if DEMO_MODE and cursor.fetchone()[0] == 0:
            # Seed users
            users = [
                ("student@gmail.com", "password", "student"),
                ("provider@gmail.com", "password", "provider"),
                ("kotamess@gmail.com", "password", "provider"),
                ("tadka@gmail.com", "password", "provider")
            ]
            users = [(e, generate_password_hash(p), r) for e, p, r in users]
            cursor.executemany("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", users)
            
            # Default weekly menus
            weekly_menu_default = {
                "Monday": {
                    "breakfast": {"title": "Poha & Jalebi", "desc": "Indori Poha with Sev and Jalebi", "calories": 350},
                    "lunch": {"title": "Dal Bati", "desc": "Traditional Dal Bati with Churma and ghee", "calories": 750},
                    "dinner": {"title": "Paneer Masala & Roti", "desc": "Soft Paneer Masala, 4 Butter Rotis, Salad", "calories": 600}
                },
                "Tuesday": {
                    "breakfast": {"title": "Aloo Paratha", "desc": "2 Aloo Parathas with curd and pickle", "calories": 450},
                    "lunch": {"title": "Chole Bhature", "desc": "Spicy Chole with 2 fluffy Bhaturas", "calories": 700},
                    "dinner": {"title": "Sev Tamatar & Roti", "desc": "Sev Tamatar curry, 4 Rotis, Rice", "calories": 550}
                },
                "Wednesday": {
                    "breakfast": {"title": "Idli Sambhar", "desc": "3 Steamed Idlis with Sambhar and Coconut Chutney", "calories": 300},
                    "lunch": {"title": "Rajma Chawal", "desc": "Home-style Rajma curry with Jeera Rice", "calories": 650},
                    "dinner": {"title": "Aloo Gobhi & Roti", "desc": "Aloo Gobhi dry, 4 Rotis, Dal Tadka", "calories": 500}
                },
                "Thursday": {
                    "breakfast": {"title": "Methi Thepla", "desc": "3 Methi Theplas with tea and pickle", "calories": 350},
                    "lunch": {"title": "Kadhi Pakoda & Rice", "desc": "Punjabi Kadhi Pakoda with Steamed Rice", "calories": 600},
                    "dinner": {"title": "Mix Veg & Paratha", "desc": "Seasonal Mix Veg, 3 Laccha Parathas", "calories": 580}
                },
                "Friday": {
                    "breakfast": {"title": "Sprouted Moong Salad", "desc": "High protein sprouted moong with veggies", "calories": 250},
                    "lunch": {"title": "Veg Biryani & Raita", "desc": "Fragrant Veg Biryani served with cucumber Raita", "calories": 680},
                    "dinner": {"title": "Mushroom Masala & Roti", "desc": "Mushroom curry, 4 Rotis, Salad", "calories": 590}
                },
                "Saturday": {
                    "breakfast": {"title": "Veg Sandwich", "desc": "2 Grilled Veg Sandwiches with green chutney", "calories": 320},
                    "lunch": {"title": "Lauki Kofta & Roti", "desc": "Lauki Kofta curry, 4 Rotis, Rice", "calories": 550},
                    "dinner": {"title": "Khichdi Kadhi", "desc": "Light Moong Dal Khichdi served with Gujarati Kadhi", "calories": 450}
                },
                "Sunday": {
                    "breakfast": {"title": "Puri Sabji", "desc": "4 Puris with spicy Aloo rassa", "calories": 500},
                    "lunch": {"title": "Special Shahi Paneer Thali", "desc": "Shahi Paneer, Dal Makhani, Pulao, 2 Butter Naans, Sweet", "calories": 900},
                    "dinner": {"title": "Kitchen Holiday", "desc": "No dinner service on Sunday night", "calories": 0}
                }
            }
            weekly_menu_json = json.dumps(weekly_menu_default)

            # Seed services
            services = [
                ("provider@gmail.com", "Mom's Magic Kitchen", 4.8, "Bhawarkua, Indore (Near Allen Institute)", 3200, "Healthy and hygienic home-style cooked food prepared daily with fresh ingredients. Specializes in light spices for students living away from home.", "both", "assets/homestyle_tiffin.jpg", "Breakfast, Lunch, Dinner", weekly_menu_json, 22.6974, 75.8674),
                ("kotamess@gmail.com", "Kota Junction Mess", 4.5, "Rajeev Gandhi Nagar, Kota (Near Resonance)", 2900, "Affordable and hygienic meals catered specifically for JEE/NEET aspirants. Pure vegetarian kitchen.", "veg", "assets/deluxe_thali.jpg", "Lunch, Dinner", weekly_menu_json, 25.18, 75.83),
                ("tadka@gmail.com", "Indori Tadka Tiffin", 4.6, "Geeta Bhawan, Indore", 3400, "Delicious spicy and savory Indori thali meals. Multiple preference options available.", "both", "assets/healthy_meal.jpg", "Lunch, Dinner", weekly_menu_json, 22.72, 75.88)
            ]
            cursor.executemany("""
                INSERT INTO services (
                    provider_email, name, rating, locality, price, description, preference, image, meals_list, weekly_menu, latitude, longitude
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, services)
            conn.commit()

DEMO_EMAILS = ("student@gmail.com", "provider@gmail.com", "kotamess@gmail.com", "tadka@gmail.com")


def purge_demo_accounts():
    """Remove built-in demo accounts that still use the default password.

    Opt-in (PURGE_DEMO=1) so nothing is deleted unless the owner asks. Accounts whose
    password was changed are left alone. Returns the number of accounts removed.
    """
    removed = 0
    with sqlite3.connect(DATABASE) as conn:
        conn.row_factory = sqlite3.Row
        for email in DEMO_EMAILS:
            user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
            if not user or not check_password_hash(user['password'], 'password'):
                continue
            conn.execute("DELETE FROM subscriptions WHERE student_email = ? OR service_id IN "
                         "(SELECT id FROM services WHERE provider_email = ?)", (email, email))
            conn.execute("DELETE FROM services WHERE provider_email = ?", (email,))
            conn.execute("DELETE FROM users WHERE id = ?", (user['id'],))
            removed += 1
        conn.commit()
    return removed


# Initialize database on startup
init_db()
if os.environ.get('PURGE_DEMO') == '1' and not DEMO_MODE:
    print(f"PURGE_DEMO: removed {purge_demo_accounts()} demo account(s)")


# ---------------------------------------------------------------- static files
@app.route('/')
def index():
    return send_from_directory(BASE_DIR, 'index.html')


@app.route('/style.css')
def css():
    return send_from_directory(BASE_DIR, 'style.css')


@app.route('/js/<path:filename>')
def js_files(filename):
    return send_from_directory(os.path.join(BASE_DIR, 'js'), filename)


@app.route('/assets/<path:filename>')
def assets(filename):
    return send_from_directory(os.path.join(BASE_DIR, 'assets'), filename)


@app.route('/uploads/<path:filename>')
def uploads(filename):
    return send_from_directory(UPLOAD_DIR, filename)


@app.route('/api/config', methods=['GET'])
def config():
    # "storage" lets the owner confirm a persistent disk is really in use (no paths are exposed).
    return jsonify({
        "demo": DEMO_MODE,
        "storage": {
            "custom_dir": os.path.abspath(DATA_DIR) != os.path.abspath(BASE_DIR),
            "is_mount": os.path.ismount(DATA_DIR),
            "db_exists": os.path.exists(DATABASE),
        },
    })


# ---------------------------------------------------------------- auth
LOGIN_FAILS = {}          # (ip, email) -> (count, first_failure_ts)
MAX_FAILS, LOCK_SECONDS = 5, 60


def login_locked(key):
    count, first = LOGIN_FAILS.get(key, (0, 0))
    if count >= MAX_FAILS:
        remaining = int(LOCK_SECONDS - (time.time() - first))
        if remaining > 0:
            return remaining
        LOGIN_FAILS.pop(key, None)
    return 0


def user_payload(row):
    return {"email": row['email'], "role": row['role'], "phone": row['phone'] or ''}


@app.route('/api/auth/register', methods=['POST'])
def register():
    data = json_body()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))
    role = data.get('role', 'student')
    phone_raw = str(data.get('phone', '')).strip()

    if not EMAIL_RE.match(email):
        return err("Enter a valid email address.")
    if role not in ALLOWED_ROLES:
        return err("Invalid role.")
    if len(password) < 6:
        return err("Password must be at least 6 characters.")
    phone = ''
    if phone_raw or role == 'provider':
        phone = normalize_phone(phone_raw)
        if not phone:
            return err("Enter a valid 10-digit mobile number.")

    try:
        conn = get_db()
        conn.execute("INSERT INTO users (email, password, role, phone, created_at) VALUES (?, ?, ?, ?, ?)",
                     (email, generate_password_hash(password), role, phone, datetime.date.today().isoformat()))
        conn.commit()
    except sqlite3.IntegrityError:
        return err("Email is already registered.")
    except Exception:
        app.logger.exception("register failed")
        return err("Registration failed.", 500)

    session.clear()
    session['user_email'] = email
    session['user_role'] = role
    return jsonify({"success": True, "user": {"email": email, "role": role, "phone": phone}})


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = json_body()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))
    key = (request.remote_addr, email)

    wait = login_locked(key)
    if wait:
        return err(f"Too many attempts. Try again in {wait} seconds.", 429)

    user = get_db().execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if user and check_password_hash(user['password'], password):
        LOGIN_FAILS.pop(key, None)
        session.clear()
        session['user_email'] = user['email']
        session['user_role'] = user['role']
        return jsonify({"success": True, "user": user_payload(user)})

    count, first = LOGIN_FAILS.get(key, (0, time.time()))
    LOGIN_FAILS[key] = (count + 1, first if count else time.time())
    return err("Invalid email or password.", 401)


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"success": True})


@app.route('/api/auth/me', methods=['GET'])
def get_current_user():
    if 'user_email' in session:
        user = get_db().execute("SELECT * FROM users WHERE email = ?", (session['user_email'],)).fetchone()
        if user:
            return jsonify({"success": True, "user": user_payload(user)})
        session.clear()
    return jsonify({"success": False, "user": None})


@app.route('/api/auth/change-password', methods=['POST'])
def change_password():
    bad = require_role()
    if bad:
        return bad
    data = json_body()
    current, new = str(data.get('current', '')), str(data.get('new', ''))
    if len(new) < 6:
        return err("New password must be at least 6 characters.")
    conn = get_db()
    user = conn.execute("SELECT * FROM users WHERE email = ?", (session['user_email'],)).fetchone()
    if not user or not check_password_hash(user['password'], current):
        return err("Current password is incorrect.", 401)
    conn.execute("UPDATE users SET password = ? WHERE id = ?", (generate_password_hash(new), user['id']))
    conn.commit()
    return jsonify({"success": True})


@app.route('/api/auth/phone', methods=['POST'])
def update_phone():
    bad = require_role()
    if bad:
        return bad
    phone = normalize_phone(json_body().get('phone'))
    if not phone:
        return err("Enter a valid 10-digit mobile number.")
    conn = get_db()
    conn.execute("UPDATE users SET phone = ? WHERE email = ?", (phone, session['user_email']))
    if session.get('user_role') == 'provider':
        conn.execute("UPDATE services SET phone = ? WHERE provider_email = ?", (phone, session['user_email']))
    conn.commit()
    return jsonify({"success": True, "phone": phone})


# ---------------------------------------------------------------- kitchens
@app.route('/api/upload', methods=['POST'])
def upload_image():
    bad = require_role('provider')
    if bad:
        return bad
    f = request.files.get('file')
    if not f:
        return err("No file uploaded.")
    head = f.read(12)
    f.seek(0)
    if head.startswith(b'\xff\xd8\xff'):
        ext = 'jpg'
    elif head.startswith(b'\x89PNG\r\n\x1a\n'):
        ext = 'png'
    elif head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        ext = 'webp'
    else:
        return err("Only JPG, PNG or WEBP images are allowed.")
    name = f"{secrets.token_hex(16)}.{ext}"
    f.save(os.path.join(UPLOAD_DIR, name))
    return jsonify({"success": True, "url": f"uploads/{name}"})


@app.errorhandler(413)
def too_large(_):
    return err("File too large (max 3 MB).", 413)


@app.route('/api/me/kitchen', methods=['GET'])
def my_kitchen():
    bad = require_role('provider')
    if bad:
        return bad
    row = get_db().execute("SELECT * FROM services WHERE provider_email = ?", (session['user_email'],)).fetchone()
    if not row:
        return jsonify({"success": True, "kitchen": None})
    return jsonify({"success": True, "kitchen": public_service(row)})


@app.route('/api/onboard', methods=['POST'])
@app.route('/api/kitchen', methods=['PUT'])
def onboard():
    bad = require_role('provider')
    if bad:
        return bad

    data = json_body()
    provider_email = session['user_email']
    name = str(data.get('name', '')).strip()
    locality = str(data.get('locality', '')).strip()
    description = str(data.get('description', '')).strip()
    preference = data.get('preference', 'both')
    image = data.get('image') or 'assets/homestyle_tiffin.jpg'
    meals_list = data.get('meals_list', 'Lunch, Dinner')

    if not name or not locality:
        return err("Kitchen name and locality are required.")
    if len(name) > 80 or len(locality) > 120 or len(description) > 1000:
        return err("One of the fields is too long.")
    try:
        price = int(data.get('price', 0))
    except (TypeError, ValueError):
        return err("Invalid price.")
    if not 500 <= price <= 20000:
        return err("Price must be between 500 and 20000.")
    if preference not in ('veg', 'nonveg', 'both'):
        return err("Invalid food preference.")
    if not IMAGE_RE.match(str(image)):
        return err("Invalid image.")
    served = served_slots(meals_list)
    if not served:
        return err("Choose at least one meal slot.")
    meals_list = ", ".join(s.capitalize() for s in served)
    phone = normalize_phone(data.get('phone'))
    if not phone:
        return err("Enter a valid 10-digit mobile number.")

    conn = get_db()
    row = conn.execute("SELECT id FROM services WHERE provider_email = ?", (provider_email,)).fetchone()
    if row:
        conn.execute("""
            UPDATE services
            SET name=?, locality=?, price=?, description=?, preference=?, image=?, meals_list=?, phone=?
            WHERE provider_email=?
        """, (name, locality, price, description, preference, image, meals_list, phone, provider_email))
    else:
        empty_menu = {day: {"breakfast": {}, "lunch": {}, "dinner": {}} for day in DAYS}
        conn.execute("""
            INSERT INTO services (provider_email, name, locality, price, description, preference, image,
                                  meals_list, weekly_menu, latitude, longitude, phone, is_open)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 22.7196, 75.8577, ?, 1)
        """, (provider_email, name, locality, price, description, preference, image, meals_list,
              json.dumps(empty_menu), phone))
    conn.execute("UPDATE users SET phone = ? WHERE email = ?", (phone, provider_email))
    conn.commit()
    return jsonify({"success": True})


@app.route('/api/kitchen/open', methods=['POST'])
def toggle_open():
    bad = require_role('provider')
    if bad:
        return bad
    is_open = 1 if json_body().get('is_open') else 0
    conn = get_db()
    conn.execute("UPDATE services SET is_open = ? WHERE provider_email = ?", (is_open, session['user_email']))
    conn.commit()
    return jsonify({"success": True, "is_open": bool(is_open)})


@app.route('/api/services', methods=['GET'])
def get_services():
    search = request.args.get('search', '').strip().lower()
    locality = request.args.get('locality', '').strip().lower()
    max_price = request.args.get('max_price', type=int)
    preference = request.args.get('preference', '').lower()
    meal_prefs = [m.lower() for m in request.args.getlist('meal_pref')]
    sort = request.args.get('sort', 'rating')

    rows = get_db().execute("SELECT * FROM services WHERE is_open = 1").fetchall()
    result = []
    for r in rows:
        s = public_service(r)
        haystack = f"{s['name']} {s['description']} {s['locality']}".lower()
        if search and search not in haystack:
            continue
        if locality and locality not in s['locality'].lower():
            continue
        if max_price and s['price'] > max_price:
            continue
        if preference in ('veg', 'nonveg') and s['preference'] not in (preference, 'both'):
            continue
        if any(m not in s['meals_list'].lower() for m in meal_prefs):
            continue
        result.append(s)

    keys = {
        'price_asc': (lambda s: s['price'], False),
        'price_desc': (lambda s: s['price'], True),
        'rating': (lambda s: s['rating'], True),
    }
    key, reverse = keys.get(sort, keys['rating'])
    result.sort(key=key, reverse=reverse)
    return jsonify(result)


@app.route('/api/services/<int:service_id>', methods=['GET'])
def get_service_detail(service_id):
    row = get_db().execute("SELECT * FROM services WHERE id = ?", (service_id,)).fetchone()
    if not row:
        return err("Kitchen not found", 404)
    return jsonify(public_service(row))


@app.route('/api/services/menu', methods=['POST'])
def save_menu():
    bad = require_role('provider')
    if bad:
        return bad
    weekly_menu = json_body().get('weekly_menu')
    if not isinstance(weekly_menu, dict) or not weekly_menu:
        return err("Menu data missing")

    clean = {}
    for day in DAYS:
        day_menu = weekly_menu.get(day) if isinstance(weekly_menu.get(day), dict) else {}
        clean[day] = {}
        for slot in SLOTS:
            meal = day_menu.get(slot)
            if isinstance(meal, dict) and str(meal.get('title', '')).strip():
                try:
                    calories = max(0, min(5000, int(meal.get('calories', 0))))
                except (TypeError, ValueError):
                    calories = 0
                clean[day][slot] = {
                    "title": str(meal['title']).strip()[:80],
                    "desc": str(meal.get('desc', '')).strip()[:160],
                    "calories": calories,
                }
            else:
                clean[day][slot] = {}
    conn = get_db()
    conn.execute("UPDATE services SET weekly_menu = ? WHERE provider_email = ?",
                 (json.dumps(clean), session['user_email']))
    conn.commit()
    return jsonify({"success": True})


# ---------------------------------------------------------------- subscriptions
@app.route('/api/subscriptions', methods=['GET'])
def get_subscriptions():
    bad = require_role()
    if bad:
        return bad
    email, role = session['user_email'], session['user_role']
    conn = get_db()

    if role == 'student':
        rows = conn.execute("""
            SELECT s.*, k.name AS kitchen_name, k.locality AS kitchen_locality, k.phone AS kitchen_phone
            FROM subscriptions s JOIN services k ON s.service_id = k.id
            WHERE s.student_email = ?
            ORDER BY s.id DESC
        """, (email,)).fetchall()
    else:
        rows = conn.execute("""
            SELECT s.*, u.phone AS student_phone
            FROM subscriptions s
            JOIN services k ON s.service_id = k.id
            LEFT JOIN users u ON u.email = s.student_email
            WHERE k.provider_email = ?
            ORDER BY s.id DESC
        """, (email,)).fetchall()

    subs = [dict(r) for r in rows]
    for sub in subs:
        sub['meals'] = json.loads(sub['meals'])
    return jsonify(subs)


@app.route('/api/subscriptions', methods=['POST'])
def create_subscription():
    bad = require_role('student')
    if bad:
        return bad
    data = json_body()
    try:
        service_id = int(data.get('service_id'))
    except (TypeError, ValueError):
        return err("Invalid kitchen.")
    address = str(data.get('address', '')).strip()
    if len(address) < 5 or len(address) > 250:
        return err("Enter a complete delivery address.")

    today = datetime.date.today()
    try:
        start = datetime.date.fromisoformat(str(data.get('start_date') or today.isoformat()))
    except ValueError:
        return err("Invalid start date.")
    if start < today or start > today + datetime.timedelta(days=60):
        return err("Start date must be within the next 60 days.")

    conn = get_db()
    service = conn.execute("SELECT * FROM services WHERE id = ?", (service_id,)).fetchone()
    if not service:
        return err("Kitchen not found", 404)
    if not service['is_open']:
        return err("This kitchen is not accepting new subscriptions right now.", 409)

    served = served_slots(service['meals_list'])
    meals = clean_meals(data.get('meals'), served)
    price = compute_price(service['price'], meals, served)
    if price <= 0:
        return err("Select at least one meal.")

    existing = conn.execute("""
        SELECT id FROM subscriptions
        WHERE student_email = ? AND service_id = ? AND status IN ('active', 'paused')
    """, (session['user_email'], service_id)).fetchone()
    if existing:
        return err("You already have a subscription with this kitchen. Manage it in My Subscriptions.", 409)

    conn.execute("""
        INSERT INTO subscriptions (student_email, service_id, price, meals, address, status, start_date, created_at)
        VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
    """, (session['user_email'], service_id, price, json.dumps(meals), address, start.isoformat(), today.isoformat()))
    conn.commit()
    return jsonify({"success": True, "price": price})


def _owned_sub_id():
    try:
        return int(json_body().get('sub_id'))
    except (TypeError, ValueError):
        return None


@app.route('/api/subscriptions/update-address', methods=['POST'])
def update_sub_address():
    bad = require_role('student')
    if bad:
        return bad
    address = str(json_body().get('address', '')).strip()
    sub_id = _owned_sub_id()
    if sub_id is None:
        return err("Invalid subscription.")
    if len(address) < 5 or len(address) > 250:
        return err("Enter a complete delivery address.")
    conn = get_db()
    cur = conn.execute("UPDATE subscriptions SET address = ? WHERE id = ? AND student_email = ? AND status != 'cancelled'",
                       (address, sub_id, session['user_email']))
    conn.commit()
    if cur.rowcount == 0:
        return err("Subscription not found", 404)
    return jsonify({"success": True})


def _change_status(allowed_from, new_status):
    bad = require_role('student')
    if bad:
        return bad
    sub_id = _owned_sub_id()
    if sub_id is None:
        return err("Invalid subscription.")
    conn = get_db()
    marks = ",".join("?" * len(allowed_from))
    cancelled_at = datetime.date.today().isoformat() if new_status == 'cancelled' else None
    cur = conn.execute(
        f"UPDATE subscriptions SET status = ?, cancelled_at = COALESCE(?, cancelled_at) "
        f"WHERE id = ? AND student_email = ? AND status IN ({marks})",
        (new_status, cancelled_at, sub_id, session['user_email'], *allowed_from))
    conn.commit()
    if cur.rowcount == 0:
        return err("Subscription not found or cannot be changed.", 404)
    return jsonify({"success": True})


@app.route('/api/subscriptions/cancel', methods=['POST'])
def cancel_subscription():
    return _change_status(('active', 'paused'), 'cancelled')


@app.route('/api/subscriptions/pause', methods=['POST'])
def pause_subscription():
    return _change_status(('active',), 'paused')


@app.route('/api/subscriptions/resume', methods=['POST'])
def resume_subscription():
    return _change_status(('paused',), 'active')


# ---------------------------------------------------------------- provider insights
def _month_start(d, back):
    y, m = d.year, d.month - back
    while m <= 0:
        m += 12
        y -= 1
    return datetime.date(y, m, 1)


@app.route('/api/provider/stats', methods=['GET'])
def provider_stats():
    bad = require_role('provider')
    if bad:
        return bad
    conn = get_db()
    kitchen = conn.execute("SELECT id FROM services WHERE provider_email = ?", (session['user_email'],)).fetchone()
    if not kitchen:
        return err("Kitchen not set up.", 404)
    subs = conn.execute("SELECT * FROM subscriptions WHERE service_id = ?", (kitchen['id'],)).fetchall()

    today = datetime.date.today()
    labels, revenue = [], []
    for back in range(5, -1, -1):
        start = _month_start(today, back)
        end = _month_start(today, back - 1) if back else today + datetime.timedelta(days=1)
        total = 0
        for s in subs:
            created = datetime.date.fromisoformat(s['created_at'])
            cancelled = datetime.date.fromisoformat(s['cancelled_at']) if s['cancelled_at'] else None
            if created < end and (cancelled is None or cancelled >= start):
                total += s['price']
        labels.append(start.strftime('%b'))
        revenue.append(total)

    live = [s for s in subs if s['status'] == 'active']
    return jsonify({
        "success": True,
        "labels": labels,
        "revenue": revenue,
        "subscribers": len(live),
        "monthly_revenue": sum(s['price'] for s in live),
        "paused": sum(1 for s in subs if s['status'] == 'paused'),
    })


@app.route('/api/provider/deliveries', methods=['GET'])
def provider_deliveries():
    bad = require_role('provider')
    if bad:
        return bad
    today = datetime.date.today()
    day = DAYS[today.weekday()]
    rows = get_db().execute("""
        SELECT s.*, u.phone AS student_phone
        FROM subscriptions s
        JOIN services k ON s.service_id = k.id
        LEFT JOIN users u ON u.email = s.student_email
        WHERE k.provider_email = ? AND s.status = 'active' AND s.start_date <= ?
    """, (session['user_email'], today.isoformat())).fetchall()

    slots = {slot: [] for slot in SLOTS}
    for r in rows:
        meals = json.loads(r['meals']).get(day, {})
        for slot in SLOTS:
            if meals.get(slot):
                slots[slot].append({"email": r['student_email'], "address": r['address'],
                                    "phone": r['student_phone'] or ''})
    return jsonify({"success": True, "day": day, "date": today.isoformat(), "slots": slots,
                    "total": sum(len(v) for v in slots.values())})


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    debug = os.environ.get('FLASK_ENV', 'production') == 'development'
    app.run(debug=debug, host='0.0.0.0', port=port)
