# 🍕 FoodieHub
### Smart Food Delivery & Restaurant Management Platform

> A modern and responsive food ordering web application inspired by Zomato & Swiggy.

---

## 🚀 About The Project

FoodieHub is a full-featured food delivery platform designed for:
- 👤 Customers
- 🍽️ Restaurants
- 🛡️ Admins

The project focuses on creating a clean UI/UX, smooth user experience, and scalable frontend architecture using React.js.

---

# ✨ Features

## 👤 Customer Features
- 🔍 Search Restaurants & Foods
- 🛒 Add to Cart
- ❤️ Wishlist / Favorites
- 📱 Responsive UI
- 📦 Order Tracking

---

## 🍽️ Restaurant Features
- 📋 Manage Food Menu
- ✅ Accept / Reject Orders
- 📊 Monitor Orders
- 💰 Sales Overview

---

## 🛡️ Admin Features
- 👥 User Management
- 🏪 Restaurant Monitoring
- 📈 Analytics Dashboard
- ⚙️ Platform Control

---

# 🛠️ Tech Stack

| Technology | Usage |
|------------|-------|
| React.js | Frontend Framework |
| HTML5 | Structure |
| CSS3 | Styling |
| JavaScript | Functionality |
| Git & GitHub | Version Control |

---

# Project Structure

```text
FoodieHub/
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
└── README.md
```

## Start Everything with One Command

From PowerShell at the project root, run:

```powershell
.\start-dev.ps1
```

The launcher starts MongoDB, the backend, and the frontend when they are not already running.

## Run Frontend and Backend Separately

Open two PowerShell terminals from the project root.

Frontend terminal:

```powershell
cd frontend
& "C:\Program Files\nodejs\npm.cmd" run dev -- --host 0.0.0.0
```

Backend terminal:

```powershell
cd backend
& "C:\Program Files\nodejs\npm.cmd" run dev
```