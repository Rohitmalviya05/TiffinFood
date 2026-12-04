"""Backend tests. Run with:  python -m pytest -q"""
import os
import sys

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import app as tiffin  # noqa: E402


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(tiffin, 'DATABASE', str(tmp_path / 'test.db'))
    monkeypatch.setattr(tiffin, 'DEMO_MODE', True)
    tiffin.LOGIN_FAILS.clear()
    tiffin.init_db()
    return tiffin.app.test_client()


def login(c, email, password='password'):
    return c.post('/api/auth/login', json={'email': email, 'password': password})


def full_week(served=('breakfast', 'lunch', 'dinner')):
    return {d: {s: True for s in served} for d in tiffin.DAYS}


def test_passwords_are_hashed_and_login_works(client):
    assert login(client, 'student@gmail.com').json['success']
    assert login(client, 'student@gmail.com', 'nope').status_code == 401
    row = tiffin.get_db().execute("SELECT password FROM users WHERE email='student@gmail.com'").fetchone()
    assert row['password'] != 'password'


def test_login_rate_limit(client):
    for _ in range(5):
        login(client, 'student@gmail.com', 'bad')
    assert login(client, 'student@gmail.com', 'password').status_code == 429


def test_register_rules(client):
    ok = {'email': 'new@x.com', 'password': 'secret1', 'role': 'student'}
    assert client.post('/api/auth/register', json={**ok, 'role': 'admin'}).status_code == 400
    assert client.post('/api/auth/register', json={**ok, 'password': '123'}).status_code == 400
    assert client.post('/api/auth/register', json={**ok, 'role': 'provider'}).status_code == 400  # phone required
    assert client.post('/api/auth/register', json=ok).json['success']
    assert client.post('/api/auth/register', json=ok).status_code == 400  # duplicate


def test_api_requires_json_and_auth(client):
    assert client.post('/api/auth/login', data='x').status_code == 415
    assert client.get('/api/subscriptions').status_code == 401
    assert client.get('/api/me/kitchen').status_code == 401


def test_services_do_not_leak_provider_email(client):
    services = client.get('/api/services').json
    assert services and all('provider_email' not in s for s in services)
    assert client.get('/api/services/1').json.get('provider_email') is None


def test_service_filters_and_sort(client):
    names = [s['name'] for s in client.get('/api/services?sort=price_asc').json]
    assert names[0] == 'Kota Junction Mess'
    both = client.get('/api/services?meal_pref=Breakfast&meal_pref=Dinner').json
    assert all('breakfast' in s['meals_list'].lower() for s in both)


def test_subscription_price_is_server_side_and_proportional(client):
    login(client, 'student@gmail.com')
    base = client.get('/api/services/2').json['price']  # lunch + dinner
    meals = full_week(('lunch', 'dinner'))
    meals['Sunday']['dinner'] = False
    res = client.post('/api/subscriptions', json={'service_id': 2, 'price': 1, 'meals': meals,
                                                  'address': 'Hostel A room 3'})
    assert res.json['price'] == round(base * 13 / 14)


def test_duplicate_and_empty_subscription_rejected(client):
    login(client, 'student@gmail.com')
    body = {'service_id': 1, 'meals': full_week(), 'address': 'Hostel A room 3'}
    assert client.post('/api/subscriptions', json=body).json['success']
    assert client.post('/api/subscriptions', json=body).status_code == 409
    empty = {'service_id': 2, 'meals': {}, 'address': 'Hostel A room 3'}
    assert client.post('/api/subscriptions', json=empty).status_code == 400


def test_subscription_ownership_and_lifecycle(client):
    login(client, 'student@gmail.com')
    client.post('/api/subscriptions', json={'service_id': 1, 'meals': full_week(), 'address': 'Hostel A room 3'})
    sub_id = client.get('/api/subscriptions').json[0]['id']
    assert client.post('/api/subscriptions/pause', json={'sub_id': sub_id}).json['success']
    assert client.post('/api/subscriptions/pause', json={'sub_id': sub_id}).status_code == 404
    assert client.post('/api/subscriptions/resume', json={'sub_id': sub_id}).json['success']

    client.post('/api/auth/register', json={'email': 'other@x.com', 'password': 'secret1', 'role': 'student'})
    assert client.post('/api/subscriptions/cancel', json={'sub_id': sub_id}).status_code == 404

    login(client, 'student@gmail.com')
    assert client.post('/api/subscriptions/cancel', json={'sub_id': sub_id}).json['success']
    assert client.post('/api/subscriptions/resume', json={'sub_id': sub_id}).status_code == 404


def test_provider_access_and_kitchen_edit(client):
    login(client, 'student@gmail.com')
    assert client.get('/api/provider/stats').status_code == 403
    login(client, 'provider@gmail.com')
    kitchen = client.get('/api/me/kitchen').json['kitchen']
    payload = {'name': kitchen['name'], 'locality': kitchen['locality'], 'price': 3000, 'phone': '98765 43210',
               'preference': 'both', 'meals_list': 'Lunch, Dinner', 'description': 'x', 'image': kitchen['image']}
    assert client.put('/api/kitchen', json=payload).json['success']
    assert client.get('/api/me/kitchen').json['kitchen']['phone'] == '919876543210'
    assert client.put('/api/kitchen', json={**payload, 'image': 'http://evil/x.png'}).status_code == 400
    assert client.post('/api/kitchen/open', json={'is_open': False}).json['is_open'] is False
    assert all(s['id'] != kitchen['id'] for s in client.get('/api/services').json)


def test_closed_kitchen_rejects_new_subscriptions(client):
    login(client, 'provider@gmail.com')
    client.post('/api/kitchen/open', json={'is_open': False})
    login(client, 'student@gmail.com')
    res = client.post('/api/subscriptions', json={'service_id': 1, 'meals': full_week(), 'address': 'Hostel A room 3'})
    assert res.status_code == 409


def test_upload_rejects_non_images(client):
    login(client, 'provider@gmail.com')
    from io import BytesIO
    res = client.post('/api/upload', data={'file': (BytesIO(b'<script>alert(1)</script>'), 'x.png')},
                      headers={'X-Requested-With': 'XMLHttpRequest'}, content_type='multipart/form-data')
    assert res.status_code == 400
    assert client.post('/api/upload', data={}, content_type='multipart/form-data').status_code == 400  # no header


def test_no_demo_accounts_without_demo_mode(tmp_path, monkeypatch):
    monkeypatch.setattr(tiffin, 'DATABASE', str(tmp_path / 'prod.db'))
    monkeypatch.setattr(tiffin, 'DEMO_MODE', False)
    tiffin.init_db()
    assert tiffin.get_db().execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0


def test_purge_demo_accounts_keeps_changed_passwords(tmp_path, monkeypatch):
    monkeypatch.setattr(tiffin, 'DATABASE', str(tmp_path / 'purge.db'))
    monkeypatch.setattr(tiffin, 'DEMO_MODE', True)
    tiffin.init_db()
    conn = tiffin.get_db()
    conn.execute("UPDATE users SET password = ? WHERE email = 'tadka@gmail.com'",
                 (tiffin.generate_password_hash('changed-by-owner'),))
    conn.commit()
    assert tiffin.purge_demo_accounts() == 3
    left = [r[0] for r in tiffin.get_db().execute("SELECT email FROM users")]
    assert left == ['tadka@gmail.com']
