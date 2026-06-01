# Store Rating App

A full-stack web application allowing users to submit ratings for stores. Built with **Express.js**, **PostgreSQL**, and **React**.

## Features

- **3 User Roles**: System Administrator, Normal User, Store Owner
- **Admin**: Dashboard with stats, manage users & stores, filter/sort all lists
- **Normal User**: Register/login, browse stores, submit & modify ratings
- **Store Owner**: View store dashboard, see submitted ratings and average score
- **Form Validations**: Name (20-60 chars), Address (max 400), Password (8-16, uppercase + special), Email format
- **Sortable tables** on all listing pages

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Backend  | Node.js, Express.js 4             |
| Database | PostgreSQL                        |
| Auth     | JWT (jsonwebtoken) + bcrypt       |
| Frontend | React 18, React Router 6, Axios   |
| Build    | Vite 5                            |

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route handler logic
│   │   ├── db/               # DB connection & init script
│   │   ├── middleware/        # Auth & validation middleware
│   │   └── routes/           # API route definitions
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared components (Navbar, StarRating)
│   │   ├── contexts/         # AuthContext
│   │   ├── pages/            # Page components by role
│   │   │   ├── admin/
│   │   │   ├── user/
│   │   │   └── owner/
│   │   └── utils/            # API client, validators
│   └── package.json
└── database/
    └── schema.sql            # PostgreSQL schema + seed admin user
```

## Setup & Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE store_rating_db;
```

Then run the schema:

```bash
psql -U postgres -d store_rating_db -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials and JWT secret
npm install
npm run dev
```

The backend starts on **http://localhost:5000**.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:3000**.

> The Vite dev server proxies `/api` requests to `http://localhost:5000`.

## Default Admin Credentials

The schema seeds a default admin user:

| Field    | Value               |
|----------|---------------------|
| Email    | admin@example.com   |
| Password | Admin@123           |

**Change this password immediately after first login.**

## API Endpoints

### Auth (`/api/auth`)

| Method | Path        | Description              | Auth required |
|--------|-------------|--------------------------|---------------|
| POST   | /register   | Register a normal user   | No            |
| POST   | /login      | Login (all roles)        | No            |
| PUT    | /password   | Change own password      | Yes           |
| GET    | /me         | Get current user info    | Yes           |

### Admin (`/api/admin`) — role: `admin`

| Method | Path          | Description                    |
|--------|---------------|--------------------------------|
| GET    | /dashboard    | Stats (users, stores, ratings) |
| GET    | /users        | List users (filter + sort)     |
| GET    | /users/:id    | User detail                    |
| POST   | /users        | Create user                    |
| GET    | /stores       | List stores (filter + sort)    |
| POST   | /stores       | Create store                   |

### Stores (`/api/stores`) — role: `user`

| Method | Path                  | Description                     |
|--------|-----------------------|---------------------------------|
| GET    | /                     | List stores (search + sort)     |
| POST   | /:storeId/ratings     | Submit or update rating         |

### Owner (`/api/owner`) — role: `store_owner`

| Method | Path       | Description                       |
|--------|------------|-----------------------------------|
| GET    | /dashboard | Store stats + list of raters      |

## Form Validation Rules

| Field    | Rule                                                    |
|----------|---------------------------------------------------------|
| Name     | Min 20 characters, max 60 characters                    |
| Email    | Standard email format                                   |
| Password | 8-16 chars, at least 1 uppercase + 1 special character  |
| Address  | Max 400 characters                                      |

## Environment Variables

```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/store_rating_db
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```
