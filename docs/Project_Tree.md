# Nawa Project Map

## 📂 Project Root
- **`backend/`**: FastAPI (Python) Server
- **`frontend/`**: Next.js (React) Client
- **`docs/`**: Documentation and Plans
- **`README.md`**: Project overview

## 🐍 Backend (`backend/app`)
### Core (`core/`)
- **`config.py`**: Environment variables and settings (DB URL, Secret Keys).
- **`database.py`**: MongoDB connection logic using Motor & Beanie.
- **`security.py`**: Password hashing (Argon2) and JWT token creation/verification.

### Models (`models/`)
- **`user.py`**: User account schema (Email, Password, Role).
- **`product.py`**: Product schema (Name, Price, Stock, Variants).
- **`order.py`**: Order schema (Items, Customer Info, Status).
- **`chat.py`**: AI Chat schema (Conversations, Messages).
- **`common.py`**: Utilities (e.g., PyObjectId helper).

### Routers (`routers/`)
- **`auth.py`**: Login and Registration endpoints.
- **`products.py`**: CRUD endpoints for Products (Get, Create).
- **`orders.py`**: Order management endpoints (Get, Update Status).
- **`chat.py`**: Chat history and interaction endpoints.

### Entry Point
- **`main.py`**: Initializes FastAPI, connects DB, and includes routers.

---

## ⚛️ Frontend (`frontend/src`)
### App (`app/`)
- **`(auth)/`**: Login/Register pages (Route Group).
- **`(dashboard)/`**: Protected admin area (Dashboard, Products, Orders).
- **`layout.tsx`**: Root layout (Fonts, Global CSS).
- **`page.tsx`**: Redirects to `/dashboard`.

### Components (`components/`)
- **`ui/`**: Reusable primitives (Buttons, Inputs, Dialogs) powered by Radix UI & Tailwind.

### Lib (`lib/`)
- **`utils.ts`**: Helper functions (e.g., class name merging).
