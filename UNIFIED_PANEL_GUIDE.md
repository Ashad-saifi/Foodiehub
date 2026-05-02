# 🍽️ Foodiehub - Unified Three-Panel System (Complete Guide)

## System Architecture

The Foodiehub platform now features a unified, role-based access control system with three distinct panels for different user types.

---

## 🔐 User Roles & Access Control

### 1. **👨‍💼 Customer**
**What they can do:**
- Browse all restaurants
- View restaurant details, menu items, and customer reviews
- Search and filter food by category
- Add items to cart
- Place orders
- View their order history
- Rate and review restaurants
- Manage favorites/wishlist

**Access restrictions:**
- ❌ Cannot access other customers' data
- ❌ Cannot see restaurant analytics or revenue
- ❌ Cannot manage restaurant operations
- ✅ Can only view their own orders and history

---

### 2. **🏪 Restaurant Owner**
**What they can do:**
- View orders for their specific restaurant ONLY
- Update order status (Pending → Preparing → Ready → Delivered)
- Add/Edit/Delete menu items for their restaurant
- Toggle menu item availability
- View their restaurant's analytics and revenue
- Track completed orders and ratings

**Access restrictions:**
- ❌ Cannot access other restaurants' data
- ❌ Cannot see customer personal information
- ❌ Cannot access admin features
- ✅ Only see orders placed at their restaurant
- ✅ Only manage their own restaurant menu

---

### 3. **⚙️ Admin**
**What they can do:**
- View ALL restaurants
- View ALL customers and their data
- View ALL orders in the system
- Manage ALL menu items across all restaurants
- Add new restaurants
- Monitor user activities and analytics
- Export system data (JSON)
- View top performing restaurants
- Monitor customer spending patterns

**Access restrictions:**
- ✅ FULL SYSTEM ACCESS (No restrictions)

---

## 🔄 User Flow

### **Login Process**
```
1. User visits /panel
2. Presented with role selection screen
3. Enters Name & Email
4. Selects Role:
   - Customer: Direct access
   - Restaurant Owner: Select your restaurant
   - Admin: Direct access
5. Redirected to role-specific panel
```

---

## 📊 Dashboard Overview

### **Customer Dashboard**
- Search & Filter restaurants
- View restaurant ratings & reviews
- Browse menu items
- Favorites management
- Shopping cart
- Order history with tracking

### **Restaurant Owner Dashboard**
- Order management (filter by status)
- Menu management (add/edit/delete)
- Restaurant analytics
- Revenue tracking

### **Admin Dashboard**
- System-wide analytics
- Restaurant management
- User management (with role filters)
- Menu item management
- Order tracking
- Data export

---

## 🚀 Quick Start

**For Customers:**
1. Go to `/panel` → Select "Customer" → Browse & Order

**For Restaurant Owners:**
1. Go to `/panel` → Select "Restaurant Owner" → Choose your restaurant → Manage

**For Admins:**
1. Go to `/panel` → Select "Admin" → Full system access

---

## 🔒 Data Privacy

- Customers see only: public restaurant data, their own orders
- Owners see only: their restaurant's orders & menu
- Admins see: everything in the system
