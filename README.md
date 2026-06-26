# Blog Platform

A modern role-based blog platform with **Admin** and **Viewer** roles. Admins can manage users, create/edit/delete any post, and view dashboard analytics. Viewers can register, log in, create their own posts, and browse all published content.

---

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | React + Vite + TypeScript           |
| Backend    | Node.js + Express + TypeScript      |
| Database   | MongoDB                             |
| Styling    | Tailwind CSS                        |
| Auth       | JWT (HS256) with bcrypt passwords   |

---

## Prerequisites

- **Node.js** 18+
- **MongoDB** 6+ (local install or Docker)
- **npm** 9+ (ships with Node 18)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repo-url>
cd blog-platform
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env   # adjust values if needed
npm install
npm run dev
```

The API server starts on **http://localhost:3000**.

### 3. Start the frontend

```bash
cd frontend
cp .env.example .env   # adjust values if needed
npm install
npm run dev
```

The dev server starts on **http://localhost:5173**.

### 4. Or use Docker

```bash
docker-compose up
```

This brings up the frontend, backend, and a MongoDB instance together.

---

## Default Admin Account

On first startup the backend seeds an admin user if one does not already exist:

| Field    | Value   |
| -------- | ------- |
| Username | `admin` |
| Password | `admin` |

> Change these credentials immediately in any non-development environment.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable          | Default                                  | Description                              |
| ----------------- | ---------------------------------------- | ---------------------------------------- |
| `MONGODB_URI`     | `mongodb://localhost:27017/blog-platform` | MongoDB connection string                |
| `JWT_SECRET`      | `your-secret-key-change-in-production`   | JWT signing secret — change in production |
| `JWT_EXPIRY`      | `24h`                                    | JWT token expiry duration                |
| `BCRYPT_COST`     | `12`                                     | Bcrypt hashing cost factor               |
| `PORT`            | `3000`                                   | Server port                              |
| `NODE_ENV`        | `development`                            | Node environment                         |
| `ALLOWED_ORIGINS` | `http://localhost:5173`                   | Comma-separated CORS allowed origins     |

### Frontend (`frontend/.env`)

| Variable       | Default                  | Description                |
| -------------- | ------------------------ | -------------------------- |
| `VITE_API_URL` | `http://localhost:3000`  | Base URL for the backend API |

---

## API Endpoints

All business routes are prefixed with `/api/v1`. The health endpoint is the sole exception.

| Method   | Path                                  | Auth         | Description              |
| -------- | ------------------------------------- | ------------ | ------------------------ |
| `POST`   | `/api/v1/auth/login`                  | None         | Log in                   |
| `POST`   | `/api/v1/auth/register`               | None         | Register                 |
| `POST`   | `/api/v1/auth/logout`                 | Bearer       | Log out                  |
| `GET`    | `/api/v1/users`                       | Admin        | List users (paginated)   |
| `GET`    | `/api/v1/users/me`                    | Bearer       | Current user profile     |
| `GET`    | `/api/v1/users/:id`                   | Admin        | Get user by ID           |
| `POST`   | `/api/v1/users`                       | Admin        | Create user              |
| `DELETE` | `/api/v1/users/:id`                   | Admin        | Delete user              |
| `GET`    | `/api/v1/posts`                       | None         | List posts (paginated)   |
| `GET`    | `/api/v1/posts/:id`                   | None         | Get post by ID           |
| `POST`   | `/api/v1/posts`                       | Bearer       | Create post              |
| `PUT`    | `/api/v1/posts/:id`                   | Owner/Admin  | Update post              |
| `DELETE` | `/api/v1/posts/:id`                   | Owner/Admin  | Delete post              |
| `GET`    | `/api/v1/public/landing`              | None         | Landing page data        |
| `GET`    | `/api/v1/avatar/:username`            | None         | SVG avatar               |
| `GET`    | `/api/v1/admin/dashboard/stats`       | Admin        | Dashboard stats          |
| `GET`    | `/api/v1/admin/dashboard/recent-posts`| Admin        | Recent posts             |
| `GET`    | `/api/health`                         | None         | Health check             |

For full request/response schemas see [`contract/API_CONTRACT.md`](contract/API_CONTRACT.md).

---

## Project Structure

```
blog-platform/
├── backend/                 # Express + TypeScript API
│   ├── src/
│   │   ├── config/          # Environment & database configuration
│   │   ├── middleware/       # Auth, error-handling, validation middleware
│   │   ├── models/          # Mongoose models (User, Post)
│   │   ├── routes/          # Express route handlers
│   │   ├── services/        # Business logic layer
│   │   ├── types/           # Shared TypeScript types & interfaces
│   │   ├── utils/           # Utility helpers
│   │   └── index.ts         # Application entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/                # React + Vite + TypeScript SPA
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React context providers (Auth)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Page-level components
│   │   ├── services/        # API client & service layer
│   │   ├── types/           # Shared TypeScript types & interfaces
│   │   ├── App.tsx          # Root component with routing
│   │   └── main.tsx         # Vite entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── tsconfig.json
├── contract/                # Shared API contract
│   └── API_CONTRACT.md
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification of this software is strictly prohibited.
