import sqlite3
import json
import os
import secrets
from werkzeug.security import generate_password_hash, check_password_hash
from flask import Flask, request, jsonify, session, send_from_directory

app = Flask(__name__, static_folder='.', template_folder='.')
# Use SECRET_KEY from the environment; otherwise generate a random per-process key
# (sessions then reset on restart, which is safe, but set SECRET_KEY in production).
app.secret_key = os.environ.get('SECRET_KEY') or secrets.token_hex(32)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE='Lax',
    SESSION_COOKIE_SECURE=os.environ.get('COOKIE_SECURE') == '1',  # set COOKIE_SECURE=1 behind HTTPS
)

ALLOWED_ROLES = {'student', 'provider'}

DATABASE = 'tiffinfood.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

@app.before_request
def csrf_guard():
    # SameSite cookies already block most cross-site posts; additionally require JSON
    # for state-changing API calls, which a cross-site HTML form cannot send.
    if request.method == 'POST' and request.path.startswith('/api/'):
        if not request.is_json:
            return jsonify({"success": False, "message": "JSON body required."}), 415

def json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}

def compute_price(base_price, meals):
    # Mirrors the client formula: skipped weekly slots deduct Rs.130 each, min Rs.1200.
    total = selected = 0
    for day_meals in (meals or {}).values():
        if not isinstance(day_meals, dict):
            continue
        for chosen in day_meals.values():
            total += 1
            if chosen:
                selected += 1
    return max(1200, base_price - (total - selected) * 130)

def init_db():
    with sqlite3.connect(DATABASE) as conn:
        cursor = conn.cursor()
        
        # 1. Create Users Table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT NOT NULL
            )
        ''')
        
        # 2. Create Services (Kitchens) Table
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
        
        # 3. Create Subscriptions Table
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
        conn.commit()

        # Migrate any legacy plaintext passwords to hashes
        cursor.execute("SELECT id, password FROM users")
        for uid, pw in cursor.fetchall():
            if not pw.startswith(('scrypt:', 'pbkdf2:')):
                cursor.execute("UPDATE users SET password = ? WHERE id = ?", (generate_password_hash(pw), uid))
        conn.commit()

        # --- SEEDING DEFAULT USERS & KITCHENS ---
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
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

# Initialize database on startup
init_db()

# --- ROUTES FOR SERVING FRONTEND FILES ---
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/style.css')
def css():
    return send_from_directory('.', 'style.css')

@app.route('/app.js')
def js():
    return send_from_directory('.', 'app.js')

@app.route('/assets/<path:filename>')
def assets(filename):
    return send_from_directory('assets', filename)

# --- AUTHENTICATION ENDPOINTS ---
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = json_body()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))
    role = data.get('role', 'student')

    if not email or not password:
        return jsonify({"success": False, "message": "Email and Password are required."}), 400
    if role not in ALLOWED_ROLES:
        return jsonify({"success": False, "message": "Invalid role."}), 400
    if len(password) < 6:
        return jsonify({"success": False, "message": "Password must be at least 6 characters."}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO users (email, password, role) VALUES (?, ?, ?)", (email, generate_password_hash(password), role))
        conn.commit()
        
        session.clear()
        session['user_email'] = email
        session['user_role'] = role
        return jsonify({"success": True, "user": {"email": email, "role": role}})
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "message": "Email is already registered."}), 400
    except Exception as e:
        app.logger.exception("register failed")
        return jsonify({"success": False, "message": "Registration failed."}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = json_body()
    email = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = cursor.fetchone()

    if user and check_password_hash(user['password'], password):
        session.clear()
        session['user_email'] = user['email']
        session['user_role'] = user['role']
        return jsonify({"success": True, "user": {"email": user['email'], "role": user['role']}})
    else:
        return jsonify({"success": False, "message": "Invalid email or password."}), 401

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({"success": True})

@app.route('/api/auth/me', methods=['GET'])
def get_current_user():
    if 'user_email' in session:
        return jsonify({
            "success": True,
            "user": {
                "email": session['user_email'],
                "role": session['user_role']
            }
        })
    return jsonify({"success": False, "user": None})

# --- KITCHEN ONBOARDING & LISTINGS ---
@app.route('/api/onboard', methods=['POST'])
def onboard():
    if 'user_email' not in session or session.get('user_role') != 'provider':
        return jsonify({"success": False, "message": "Unauthorized"}), 401
    
    data = json_body()
    provider_email = session['user_email']
    name = data.get('name')
    locality = data.get('locality')
    if not name or not locality:
        return jsonify({"success": False, "message": "Name and locality are required."}), 400
    try:
        price = int(data.get('price', 0))
        latitude = float(data.get('latitude', 22.7196))
        longitude = float(data.get('longitude', 75.8577))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Invalid numeric value."}), 400
    if price <= 0:
        return jsonify({"success": False, "message": "Price must be positive."}), 400
    description = data.get('description', '')
    preference = data.get('preference', 'both')
    image = data.get('image', 'assets/homestyle_tiffin.jpg')
    meals_list = data.get('meals_list', 'Lunch, Dinner')
    
    # Initialize basic weekly menu if creating new
    weekly_menu_default = {day: {"breakfast": {}, "lunch": {}, "dinner": {}} for day in ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]}

    conn = get_db()
    cursor = conn.cursor()
    
    # Check if already onboarded
    cursor.execute("SELECT weekly_menu FROM services WHERE provider_email = ?", (provider_email,))
    row = cursor.fetchone()
    
    if row:
        weekly_menu_json = row['weekly_menu']
        cursor.execute("""
            UPDATE services 
            SET name=?, locality=?, price=?, description=?, preference=?, image=?, meals_list=?, latitude=?, longitude=?
            WHERE provider_email=?
        """, (name, locality, price, description, preference, image, meals_list, latitude, longitude, provider_email))
    else:
        weekly_menu_json = json.dumps(weekly_menu_default)
        cursor.execute("""
            INSERT INTO services (
                provider_email, name, locality, price, description, preference, image, meals_list, weekly_menu, latitude, longitude
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (provider_email, name, locality, price, description, preference, image, meals_list, weekly_menu_json, latitude, longitude))
        
    conn.commit()
    return jsonify({"success": True})

@app.route('/api/services', methods=['GET'])
def get_services():
    search = request.args.get('search', '').lower()
    locality = request.args.get('locality', '').lower()
    max_price = request.args.get('max_price')
    preference = request.args.get('preference', '').lower()
    meal_pref = request.args.get('meal_pref', '').lower()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM services")
    rows = cursor.fetchall()
    
    services_list = []
    for r in rows:
        service = dict(r)
        service['weekly_menu'] = json.loads(service['weekly_menu'])
        
        # Apply filters in Python for ease of logic
        if search and (search not in service['name'].lower() and search not in service['description'].lower() and search not in service['locality'].lower()):
            continue
        if locality and (locality not in service['locality'].lower()):
            continue
        if max_price:
            try:
                if service['price'] > int(max_price):
                    continue
            except ValueError:
                pass
        if preference and preference != 'both':
            # If search filter veg, match veg or both. If nonveg, match nonveg or both.
            if service['preference'] != preference and service['preference'] != 'both':
                continue
        if meal_pref:
            # Match slot inside meals_list csv (e.g. "Lunch, Dinner")
            if meal_pref not in service['meals_list'].lower():
                continue
                
        services_list.append(service)
        
    return jsonify(services_list)

@app.route('/api/services/<int:service_id>', methods=['GET'])
def get_service_detail(service_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM services WHERE id = ?", (service_id,))
    row = cursor.fetchone()
    
    if not row:
        return jsonify({"success": False, "message": "Kitchen not found"}), 404
        
    service = dict(row)
    service['weekly_menu'] = json.loads(service['weekly_menu'])
    return jsonify(service)

@app.route('/api/services/menu', methods=['POST'])
def save_menu():
    if 'user_email' not in session or session.get('user_role') != 'provider':
        return jsonify({"success": False, "message": "Unauthorized"}), 401
        
    data = json_body()
    weekly_menu = data.get('weekly_menu')

    if not weekly_menu or not isinstance(weekly_menu, dict):
        return jsonify({"success": False, "message": "Menu data missing"}), 400
        
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE services SET weekly_menu = ? WHERE provider_email = ?", (json.dumps(weekly_menu), session['user_email']))
    conn.commit()
    return jsonify({"success": True})

# --- SUBSCRIPTIONS API ---
@app.route('/api/subscriptions', methods=['GET'])
def get_subscriptions():
    if 'user_email' not in session:
        return jsonify({"success": False, "message": "Unauthorized"}), 401
        
    email = session['user_email']
    role = session['user_role']
    conn = get_db()
    cursor = conn.cursor()
    
    if role == 'student':
        # Retrieve all subscriptions for student, join with service details
        cursor.execute("""
            SELECT s.*, k.name as kitchen_name, k.locality as kitchen_locality, k.provider_email
            FROM subscriptions s
            JOIN services k ON s.service_id = k.id
            WHERE s.student_email = ?
        """, (email,))
        subs = [dict(r) for r in cursor.fetchall()]
        for sub in subs:
            sub['meals'] = json.loads(sub['meals'])
        return jsonify(subs)
    else:
        # Provider dashboard subscriptions
        cursor.execute("SELECT id FROM services WHERE provider_email = ?", (email,))
        kitchen = cursor.fetchone()
        if not kitchen:
            return jsonify([])
            
        cursor.execute("SELECT * FROM subscriptions WHERE service_id = ?", (kitchen['id'],))
        subs = [dict(r) for r in cursor.fetchall()]
        for sub in subs:
            sub['meals'] = json.loads(sub['meals'])
        return jsonify(subs)

@app.route('/api/subscriptions', methods=['POST'])
def create_subscription():
    if 'user_email' not in session or session.get('user_role') != 'student':
        return jsonify({"success": False, "message": "Unauthorized"}), 401
        
    data = json_body()
    student_email = session['user_email']
    try:
        service_id = int(data.get('service_id'))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Invalid kitchen."}), 400
    meals = data.get('meals') # JSON object
    address = str(data.get('address', '')).strip()
    if not isinstance(meals, dict) or not address:
        return jsonify({"success": False, "message": "Meals and address are required."}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT price FROM services WHERE id = ?", (service_id,))
    service = cursor.fetchone()
    if not service:
        return jsonify({"success": False, "message": "Kitchen not found"}), 404
    # Price is computed server-side; any client-supplied price is ignored.
    price = compute_price(service['price'], meals)
    cursor.execute("""
        INSERT INTO subscriptions (student_email, service_id, price, meals, address, status)
        VALUES (?, ?, ?, ?, ?, 'active')
    """, (student_email, service_id, price, json.dumps(meals), address))
    conn.commit()
    return jsonify({"success": True})

@app.route('/api/subscriptions/update-address', methods=['POST'])
def update_sub_address():
    if 'user_email' not in session:
        return jsonify({"success": False, "message": "Unauthorized"}), 401
        
    data = json_body()
    try:
        sub_id = int(data.get('sub_id'))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Invalid subscription."}), 400
    address = str(data.get('address', '')).strip()
    if not address:
        return jsonify({"success": False, "message": "Address is required."}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE subscriptions SET address = ? WHERE id = ? AND student_email = ?",
                   (address, sub_id, session['user_email']))
    conn.commit()
    if cursor.rowcount == 0:
        return jsonify({"success": False, "message": "Subscription not found"}), 404
    return jsonify({"success": True})

@app.route('/api/subscriptions/cancel', methods=['POST'])
def cancel_subscription():
    if 'user_email' not in session:
        return jsonify({"success": False, "message": "Unauthorized"}), 401
        
    data = json_body()
    try:
        sub_id = int(data.get('sub_id'))
    except (TypeError, ValueError):
        return jsonify({"success": False, "message": "Invalid subscription."}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE subscriptions SET status = 'cancelled' WHERE id = ? AND student_email = ?",
                   (sub_id, session['user_email']))
    conn.commit()
    if cursor.rowcount == 0:
        return jsonify({"success": False, "message": "Subscription not found"}), 404
    return jsonify({"success": True})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    debug = os.environ.get('FLASK_ENV', 'production') == 'development'
    app.run(debug=debug, host='0.0.0.0', port=port)
