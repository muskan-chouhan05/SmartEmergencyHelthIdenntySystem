# SEHIS — Smart Emergency Health Identity System
**Flask Backend + React Frontend — Full Stack Project**

---

## Quick Start

### Terminal 1 — Backend
```powershell
cd sehis-backend
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

### Terminal 2 — Frontend
```powershell
cd sehi-app
npm install
npm start
```

---

## Backend Setup Detail

### 1. XAMPP MySQL
- Open XAMPP Control Panel → Start MySQL
- Open http://localhost/phpmyadmin
- Import tab → Choose `schema.sql` → Go

### 2. .env file (sehis-backend/.env)
```
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=any-long-random-string
DB_HOST=localhost
DB_PORT=3307
DB_USER=root
DB_PASSWORD=
DB_NAME=sehis_db
JWT_SECRET_KEY=another-long-random-string
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-16-char-app-password
MAIL_DEFAULT_SENDER=your@gmail.com
```
Leave DB_PASSWORD blank if phpMyAdmin has no password.

### 3. Flask-Migrate (first time only)
```powershell
python -m flask db init
python -m flask db migrate -m "initial"
python -m flask db upgrade
```

---

## Frontend Setup Detail

### .env file (sehi-app/.env)
```
REACT_APP_API_URL=http://127.0.0.1:5000
```
Restart `npm start` after changing this file.

---

## API Endpoints

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET  | /api/health | None | Server status |
| POST | /api/auth/register | None | Create account |
| POST | /api/auth/login | None | Login → JWT |
| GET  | /api/auth/me | JWT | Current user |
| GET  | /api/profile/ | JWT | Own profile |
| PUT  | /api/profile/ | JWT | Update profile |
| POST | /api/profile/contacts | JWT | Add emergency contact |
| GET  | /api/medical/ | JWT | Get medical data |
| PUT  | /api/medical/ | JWT | Save medical data |
| POST | /api/emergency/access | None | Access card by PIN |
| GET  | /api/emergency/card | JWT | Own emergency card |
| GET  | /api/emergency/notifications | JWT | Notifications |
| GET  | /api/admin/users | JWT+admin | List all users |
| GET  | /api/admin/stats | JWT+admin | System stats |

---

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Patient | arjun.sharma@email.com | password123 |
| Doctor | doctor@sehis.com | doctor123 |
| Admin | admin@sehis.com | admin123 |
| Responder | responder@sehis.com | resp123 |
| Hospital | hospital@sehis.com | hosp123 |

**Emergency PIN:** 1234

---

## Testing Checklist
```
□ http://127.0.0.1:5000/api/health → {"status":"ok"}
□ POST /api/auth/register → 201 + token
□ POST /api/auth/login → 200 + token
□ GET /api/auth/me (with token) → user object with health_id
□ PUT /api/medical/ (with token) → saves data
□ http://localhost:3000 → React app loads
□ Login page role buttons → auto-fill credentials
□ Login → redirects to correct role dashboard
□ Profile edit → saves without crash
□ Medical data save → success message shown
□ Emergency page → PIN 1234 → health card shown with QR
□ No terminal errors
□ No browser console errors
```

---

## Common Errors

| Error | Fix |
|-------|-----|
| Access denied (using password: NO) | .env missing or DB_PASSWORD wrong |
| Can't connect MySQL | XAMPP MySQL not running |
| Unknown database sehis_db | Import schema.sql in phpMyAdmin |
| ModuleNotFoundError | Run venv\Scripts\Activate.ps1 first |
| Cannot reach server | Wrong REACT_APP_API_URL or Flask not running |
| CORS error | Flask not running or wrong port in frontend .env |
| 401 Unauthorized | Token expired, login again |
