# ⚡ Gada Electronics — Full Stack E-Commerce

A complete, production-ready electronics e-commerce platform with:
- **Frontend** — React (white theme, animated, responsive)
- **Admin Panel** — React (full management dashboard)
- **Backend** — Django REST Framework

---

## 📁 Project Structure

```
GadaElectronics/
├── frontend/         ← React storefront (port 3000)
├── admin/            ← React admin panel (port 3001)
├── backend/          ← Django REST API (port 8000)
└── setup.sh          ← One-command setup script
```

---

## 🚀 Quick Setup (Recommended)

```bash
# 1. Clone / extract project
cd GadaElectronics

# 2. Make setup script executable and run it
chmod +x setup.sh
./setup.sh
```

That's it! The script will:
- Create Python virtual environment
- Install all Python packages
- Run Django migrations
- Create admin superuser
- Load sample products and hero slides
- Install all npm packages for frontend and admin

---

## 🛠️ Manual Setup

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

python manage.py makemigrations users
python manage.py makemigrations products
python manage.py makemigrations orders
python manage.py makemigrations offers
python manage.py migrate

# Create admin user
python manage.py createsuperuser

python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm start
```

### Admin Panel

```bash
cd admin
npm install
npm start   # Runs on port 3001
```

---

## 🌐 URLs

| Service      | URL                          |
|-------------|-------------------------------|
| Frontend    | http://localhost:3000         |
| Admin Panel | http://localhost:3001         |
| Backend API | http://localhost:8000/api     |
| Django Admin| http://localhost:8000/django-admin |

---

## 🔑 Default Admin Credentials

```
Email:    admin@gadaelectronics.com
Password: Admin@1234
```

---

## 🛒 Product Categories

| Category | Subcategories |
|----------|--------------|
| Phone | — |
| Laptop | — |
| Computer Accessory | Keyboard, Mouse, Wire, CPU, RAM |
| Storage Device | — |
| Headphone | — |
| TV | — |
| AC | — |
| Washing Machine | — |
| Music | — |
| Smart Watch | — |

---

## 🔗 API Endpoints

```
POST   /api/users/register/        Register new user
POST   /api/users/login/           Login (returns JWT)
POST   /api/users/google-auth/     Google OAuth login
GET    /api/users/profile/         Get user profile
GET    /api/users/admin/stats/     Dashboard stats (admin)
GET    /api/users/admin/users/     List all users (admin)

GET    /api/products/              List products (with filters)
GET    /api/products/{slug}/       Product detail
GET    /api/products/featured/     Featured products
GET    /api/products/categories_list/ All categories
POST   /api/products/              Create product (admin)
PATCH  /api/products/{id}/         Update product (admin)
DELETE /api/products/{id}/         Delete product (admin)
POST   /api/products/{id}/upload_image/  Upload image (admin)

GET    /api/orders/                My orders (or all for admin)
POST   /api/orders/                Create order
PATCH  /api/orders/{id}/update_status/ Update status (admin)

GET    /api/offers/hero-slides/    Hero slides
POST   /api/offers/hero-slides/    Create slide (admin)
GET    /api/offers/                Offers list
POST   /api/offers/                Create offer (admin)
```

---

## ⚙️ Environment Variables

Create `backend/.env`:
```
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

Create `admin/.env`:
```
REACT_APP_API_URL=http://localhost:8000/api
PORT=3001
```

---

## 🎨 Features

### Frontend
- ✅ Hero slider with 5 slides (auto-play + manual nav)
- ✅ Animated category horizontal scroll
- ✅ Product grid with hover effects
- ✅ Product detail page with reviews
- ✅ Shopping cart with persistent state
- ✅ Checkout with address form
- ✅ Google OAuth login/signup
- ✅ My Orders page
- ✅ Responsive (mobile, tablet, desktop)
- ✅ Smooth scroll animations (Framer Motion)
- ✅ White/blue theme with rounded bold fonts

### Admin Panel
- ✅ Dashboard with live stats + charts
- ✅ Product management (add/edit/delete/image upload)
- ✅ Order management with status updates
- ✅ User management (activate/deactivate/delete)
- ✅ Hero slide management (add/edit/delete with image)
- ✅ Offers/coupon management
- ✅ Collapsible sidebar
- ✅ Responsive mobile layout

### Backend
- ✅ JWT authentication
- ✅ Google OAuth endpoint
- ✅ Product CRUD with images
- ✅ Order management with status tracking
- ✅ Admin statistics API
- ✅ CORS configured for local dev
- ✅ SQLite (easy swap to PostgreSQL)

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router 6, Framer Motion, Axios |
| Admin | React 18, Recharts, Framer Motion |
| Backend | Django 4.2, Django REST Framework, JWT |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT + Google OAuth |
| Styling | Custom CSS with CSS variables |
| Fonts | Nunito + Poppins (Google Fonts) |
