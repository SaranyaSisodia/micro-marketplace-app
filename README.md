# 🛍️ Micro Marketplace

Full-stack marketplace app: Node.js + React Web + React Native Mobile.

## 📁 Project Structure

```
micro-marketplace/
├── backend/                      ← Node.js + Express REST API
│   ├── src/
│   │   ├── models/
│   │   │   ├── User.js           ← User schema (bcrypt password, favorites array)
│   │   │   └── Product.js        ← Product schema (text-search index)
│   │   ├── routes/
│   │   │   ├── auth.js           ← POST /auth/register  POST /auth/login  GET /auth/me
│   │   │   ├── products.js       ← CRUD + search + pagination  GET/POST/PUT/DELETE /products
│   │   │   └── favorites.js      ← GET/POST/DELETE /favorites/:id
│   │   ├── middleware/
│   │   │   └── auth.js           ← JWT verify middleware
│   │   ├── server.js             ← Express entry point
│   │   └── seed.js               ← Populates DB with 10 products + 2 users
│   ├── .env.example
│   └── package.json
│
├── web/                          ← React 18 web app
│   ├── public/index.html
│   └── src/
│       ├── components/
│       │   ├── Navbar.js         ← Fixed top navigation
│       │   └── ProductCard.js    ← Card with heart-pop favorite animation
│       ├── pages/
│       │   ├── LoginPage.js      ← Login form + demo buttons
│       │   ├── RegisterPage.js   ← Registration with validation
│       │   ├── ProductsPage.js   ← Search + filter + sort + pagination + skeleton loading
│       │   ├── ProductDetailPage.js ← Full product view
│       │   └── FavoritesPage.js  ← Saved products list
│       ├── context/
│       │   └── AuthContext.js    ← Global auth state (login/logout/register)
│       ├── hooks/
│       │   └── useFavorites.js   ← Favorite toggle logic
│       ├── utils/
│       │   └── api.js            ← Axios with auto JWT header
│       ├── App.js                ← Routes + protected route guard
│       ├── App.css               ← All styles (navy/cream/amber theme)
│       └── index.js
│
└── mobile/                       ← React Native (Expo)
    ├── src/
    │   ├── screens/              ← Login, Register, Products, Detail, Favorites
    │   ├── navigation/           ← Stack + Tab navigator
    │   ├── context/AuthContext.js
    │   └── services/api.js
    ├── App.js
    └── package.json
```

## 🔑 Test Credentials

| Role  | Email                    | Password  |
|-------|--------------------------|-----------|
| User  | user@marketplace.com     | user1234  |
| Admin | admin@marketplace.com    | admin123  |

---

## ▶️ Run Locally

### Prerequisites (install once)
1. **Node.js 18+** → https://nodejs.org → Download LTS → Install
   - Check: `node --version`
2. **MongoDB** (pick one):
   - Local: https://www.mongodb.com/try/download/community → install → runs automatically
   - Cloud (easier): https://cloud.mongodb.com → free cluster → copy connection string

---

### Step 1 — Backend (Terminal 1)

```bash
cd micro-marketplace/backend
npm install
cp .env.example .env
```

Open `.env` and set:
```
MONGODB_URI=mongodb://localhost:27017/micro-marketplace
JWT_SECRET=any_long_random_string_here_123456
PORT=5000
```

```bash
npm run seed       # creates 10 products + 2 users
npm run dev        # starts on http://localhost:5000
```

✅ You should see:
```
✅ MongoDB connected
🚀 API → http://localhost:5000
```

Test: open http://localhost:5000/health → should show `{"status":"ok"}`

---

### Step 2 — Web App (Terminal 2)

```bash
cd micro-marketplace/web
npm install
npm start          # opens http://localhost:3000
```

Login with `user@marketplace.com` / `user1234`

---

### Step 3 — Mobile App (Terminal 3, optional)

```bash
npm install -g expo-cli     # once
cd micro-marketplace/mobile
npm install
```

Find your computer IP:
- Windows: run `ipconfig` → IPv4 Address (e.g. 192.168.1.5)
- Mac: run `ifconfig en0` → inet (e.g. 192.168.1.5)

Edit `mobile/src/services/api.js`:
```js
const BASE_URL = "http://YOUR_IP_HERE:5000";
```

```bash
npx expo start
```

Install **Expo Go** on phone → scan QR code.

---

## 📡 API Endpoints

| Method | Endpoint                 | Auth | Description              |
|--------|--------------------------|------|--------------------------|
| POST   | /auth/register           | No   | Create account           |
| POST   | /auth/login              | No   | Login → JWT token        |
| GET    | /auth/me                 | Yes  | Current user info        |
| GET    | /products                | No   | List (search/filter/page)|
| GET    | /products/:id            | No   | Single product           |
| POST   | /products                | Yes  | Create product           |
| PUT    | /products/:id            | Yes  | Update product           |
| DELETE | /products/:id            | Yes  | Delete product           |
| GET    | /favorites               | Yes  | My favorites             |
| POST   | /favorites/:id           | Yes  | Add to favorites         |
| DELETE | /favorites/:id           | Yes  | Remove from favorites    |

Search: `GET /products?search=laptop&category=Electronics&page=1&limit=8&sortBy=price`

---

## 🐙 Push to GitHub

```bash
cd micro-marketplace
git init
git add .
git commit -m "feat: Micro Marketplace full-stack app"
git remote add origin https://github.com/YOUR_USERNAME/micro-marketplace.git
git branch -M main
git push -u origin main
```

---

## 🌐 Deploy Free

**Backend → Railway**: railway.app → New → Deploy from GitHub → add env vars  
**Frontend → Vercel**: vercel.com → New → Import repo → Root: `web` → add `REACT_APP_API_URL`
