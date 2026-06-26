# API Contract — Single Source of Truth

> This document is the **authoritative** API contract for both the frontend and backend.
> Every endpoint, request/response shape, and auth rule defined here must be implemented
> identically on both sides. Neither tier may invent, rename, or omit fields.

---

## Conventions

| Concern | Value |
|---|---|
| **API prefix** | `/api/v1` (all business routes) |
| **Trailing slashes** | **None** — no trailing slashes on any path |
| **Auth transport** | `Authorization: Bearer <token>` header |
| **Token storage (FE)** | `localStorage` key `authToken` |
| **Token format** | Signed JWT (HS256), secret from env `JWT_SECRET` |
| **Roles** | `"admin"` \| `"viewer"` (lowercase strings, no other values) |
| **Error shape** | `{ "error": "<ERROR_CODE>", "message": "<human-readable>" }` |
| **Pagination wrapper** | `{ "items": T[], "total": number, "page": number, "pageSize": number }` |
| **Page numbering** | 1-based (`page` starts at 1) |
| **Max page size** | `50` — backend rejects any `pageSize > 50` with `422` |
| **Default page size** | `10` |
| **Base URL env (FE)** | `VITE_API_URL` — default `http://localhost:3000` |
| **CORS env (BE)** | `ALLOWED_ORIGINS` — default `http://localhost:5173` |
| **Content-Type** | `application/json` for all endpoints unless noted otherwise |

---

## Data Models

### User

```jsonc
{
  "id": "string",          // unique identifier
  "username": "string",    // unique, non-empty
  "role": "admin" | "viewer",
  "createdAt": "string",   // ISO 8601 datetime
  "updatedAt": "string"    // ISO 8601 datetime
}
```

> `passwordHash` is **never** returned in any response.

### Post

```jsonc
{
  "id": "string",          // unique identifier
  "title": "string",       // non-empty
  "content": "string",     // non-empty
  "author": {              // populated User subset
    "id": "string",
    "username": "string",
    "role": "admin" | "viewer"
  },
  "createdAt": "string",   // ISO 8601 datetime
  "updatedAt": "string"    // ISO 8601 datetime
}
```

---

## Error Response Shape

All error responses follow this shape:

```json
{
  "error": "UNAUTHORIZED",
  "message": "Invalid or expired token"
}
```

### Standard Error Codes

| HTTP Status | `error` value | When |
|---|---|---|
| `400` | `BAD_REQUEST` | Malformed request body |
| `401` | `UNAUTHORIZED` | Missing/invalid/expired token |
| `403` | `FORBIDDEN` | Valid token but insufficient role/ownership |
| `404` | `NOT_FOUND` | Resource does not exist |
| `409` | `CONFLICT` | Duplicate resource (e.g. username taken) |
| `422` | `VALIDATION_ERROR` | Request body fails validation |
| `500` | `INTERNAL_ERROR` | Unexpected server error |

---

## Auth Endpoints

### POST `/api/v1/auth/login`

Log in with username and password.

- **Auth:** None
- **Request body:**
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Success response** `200`:
  ```json
  {
    "token": "string",
    "user": {
      "id": "string",
      "username": "string",
      "role": "admin" | "viewer"
    }
  }
  ```
- **Errors:** `401` invalid credentials, `422` validation error

---

### POST `/api/v1/auth/register`

Register a new user. New users are assigned the `"viewer"` role by default.

- **Auth:** None
- **Request body:**
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Success response** `201`:
  ```json
  {
    "token": "string",
    "user": {
      "id": "string",
      "username": "string",
      "role": "viewer"
    }
  }
  ```
- **Errors:** `409` username already taken, `422` validation error

---

### POST `/api/v1/auth/logout`

Log out the current user (server-side token invalidation if applicable).

- **Auth:** Required (Bearer JWT)
- **Request body:** None
- **Success response** `200`:
  ```json
  {
    "message": "Logged out"
  }
  ```
- **Errors:** `401` unauthorized

---

## User Endpoints

### GET `/api/v1/users`

List all users (paginated).

- **Auth:** Required — `admin` role only
- **Query params:**
  | Param | Type | Default | Description |
  |---|---|---|---|
  | `page` | number | `1` | 1-based page number |
  | `pageSize` | number | `10` | Items per page (max `50`) |
- **Success response** `200`:
  ```json
  {
    "items": [User],
    "total": 42,
    "page": 1,
    "pageSize": 10
  }
  ```
- **Errors:** `401` unauthorized, `403` not admin, `422` invalid query params

---

### GET `/api/v1/users/me`

Get the currently authenticated user's profile.

- **Auth:** Required (any role)
- **Success response** `200`:
  ```json
  User
  ```
- **Errors:** `401` unauthorized

---

### GET `/api/v1/users/:id`

Get a single user by ID.

- **Auth:** Required — `admin` role only
- **Path params:** `id` — user ID
- **Success response** `200`:
  ```json
  User
  ```
- **Errors:** `401` unauthorized, `403` not admin, `404` user not found

---

### POST `/api/v1/users`

Create a new user (admin-managed).

- **Auth:** Required — `admin` role only
- **Request body:**
  ```json
  {
    "username": "string",
    "password": "string",
    "role": "admin" | "viewer"
  }
  ```
- **Success response** `201`:
  ```json
  User
  ```
- **Errors:** `401` unauthorized, `403` not admin, `409` username taken, `422` validation error

---

### DELETE `/api/v1/users/:id`

Delete a user by ID.

- **Auth:** Required — `admin` role only
- **Path params:** `id` — user ID
- **Success response** `200`:
  ```json
  {
    "message": "User deleted"
  }
  ```
- **Errors:** `401` unauthorized, `403` not admin, `404` user not found

---

## Post Endpoints

### GET `/api/v1/posts`

List all posts (paginated). Public — no auth required.

- **Auth:** None
- **Query params:**
  | Param | Type | Default | Description |
  |---|---|---|---|
  | `page` | number | `1` | 1-based page number |
  | `pageSize` | number | `10` | Items per page (max `50`) |
- **Success response** `200`:
  ```json
  {
    "items": [Post],
    "total": 100,
    "page": 1,
    "pageSize": 10
  }
  ```

---

### GET `/api/v1/posts/:id`

Get a single post by ID with the author populated.

- **Auth:** None
- **Path params:** `id` — post ID
- **Success response** `200`:
  ```json
  Post
  ```
  > The `author` field is a populated object: `{ id, username, role }`.
- **Errors:** `404` post not found

---

### POST `/api/v1/posts`

Create a new post. The `author` is set to the authenticated user.

- **Auth:** Required (any role)
- **Request body:**
  ```json
  {
    "title": "string",
    "content": "string"
  }
  ```
- **Success response** `201`:
  ```json
  Post
  ```
- **Errors:** `401` unauthorized, `422` validation error

---

### PUT `/api/v1/posts/:id`

Update an existing post. Only the post owner or an admin may update.

- **Auth:** Required (owner or `admin`)
- **Path params:** `id` — post ID
- **Request body:**
  ```json
  {
    "title": "string",
    "content": "string"
  }
  ```
- **Success response** `200`:
  ```json
  Post
  ```
- **Errors:** `401` unauthorized, `403` not owner/admin, `404` post not found, `422` validation error

---

### DELETE `/api/v1/posts/:id`

Delete a post. Only the post owner or an admin may delete.

- **Auth:** Required (owner or `admin`)
- **Path params:** `id` — post ID
- **Success response** `200`:
  ```json
  {
    "message": "Post deleted"
  }
  ```
- **Errors:** `401` unauthorized, `403` not owner/admin, `404` post not found

---

## Public Endpoints

### GET `/api/v1/public/landing`

Fetch landing page data. No authentication required.

- **Auth:** None
- **Success response** `200`:
  ```json
  {
    "posts": [Post],
    "productInfo": {
      "title": "string",
      "description": "string",
      "features": ["string"]
    }
  }
  ```

---

## Avatar Endpoint

### GET `/api/v1/avatar/:username`

Generate and return an SVG avatar for the given username.

- **Auth:** None
- **Path params:** `username` — the username to generate an avatar for
- **Response content-type:** `image/svg+xml`
- **Success response** `200`: Raw SVG image data
- **Errors:** `404` user not found (optional — may generate a default avatar for any string)

---

## Admin Dashboard Endpoints

### GET `/api/v1/admin/dashboard/stats`

Get aggregate statistics for the admin dashboard.

- **Auth:** Required — `admin` role only
- **Success response** `200`:
  ```json
  {
    "totalUsers": 42,
    "totalAdmins": 2,
    "totalViewers": 40,
    "totalPosts": 150
  }
  ```
- **Errors:** `401` unauthorized, `403` not admin

---

### GET `/api/v1/admin/dashboard/recent-posts`

Get the most recent posts for the admin dashboard.

- **Auth:** Required — `admin` role only
- **Query params:**
  | Param | Type | Default | Description |
  |---|---|---|---|
  | `limit` | number | `5` | Number of recent posts to return (max `50`) |
- **Success response** `200`:
  ```json
  {
    "recentPosts": [
      {
        "id": "string",
        "title": "string",
        "author": {
          "id": "string",
          "username": "string",
          "role": "admin" | "viewer"
        },
        "createdAt": "string"
      }
    ]
  }
  ```
- **Errors:** `401` unauthorized, `403` not admin

---

## Health Endpoint

### GET `/api/health`

Liveness check. **No `/v1` prefix** — this is the one route exempt from API versioning so load balancers and Docker health checks can reach it at a stable path.

- **Auth:** None
- **Success response** `200`:
  ```json
  {
    "status": "ok"
  }
  ```

---

## Seeded Admin Account

On first startup the backend seeds an admin user if one does not already exist:

| Field | Value |
|---|---|
| `username` | `admin` |
| `password` | `admin` (hashed with bcrypt before storage) |
| `role` | `admin` |

> This account can be used for initial login and testing. The password is hashed
> with bcrypt; the plaintext is **never** stored.

---

## Query Parameter Conventions

- **Pagination** uses `page` (1-based) and `pageSize` (default `10`, max `50`).
- **Limit** parameters (e.g. `recent-posts?limit=5`) default as documented per endpoint.
- Unknown query parameters are silently ignored.
- Invalid numeric values result in `422 VALIDATION_ERROR`.

---

## Auth Flow Summary

```
1. Client sends POST /api/v1/auth/login with { username, password }
2. Server validates credentials, returns { token, user }
3. Client stores token in localStorage under key "authToken"
4. Client sends token on subsequent requests:
     Authorization: Bearer <token>
5. Server validates JWT signature + expiry on protected routes
6. Server extracts user ID and role from token claims
7. Route-level middleware enforces role requirements (admin vs any auth)
```

---

## CORS Configuration

- Backend reads `ALLOWED_ORIGINS` from environment (comma-separated).
- Default: `http://localhost:5173` (Vite dev server).
- Credentials are supported (`Access-Control-Allow-Credentials: true`).
- Exposed headers: `Authorization`.

---

## Endpoint Summary Table

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | None | Log in |
| `POST` | `/api/v1/auth/register` | None | Register |
| `POST` | `/api/v1/auth/logout` | Bearer | Log out |
| `GET` | `/api/v1/users` | Admin | List users (paginated) |
| `GET` | `/api/v1/users/me` | Bearer | Current user profile |
| `GET` | `/api/v1/users/:id` | Admin | Get user by ID |
| `POST` | `/api/v1/users` | Admin | Create user |
| `DELETE` | `/api/v1/users/:id` | Admin | Delete user |
| `GET` | `/api/v1/posts` | None | List posts (paginated) |
| `GET` | `/api/v1/posts/:id` | None | Get post by ID |
| `POST` | `/api/v1/posts` | Bearer | Create post |
| `PUT` | `/api/v1/posts/:id` | Owner/Admin | Update post |
| `DELETE` | `/api/v1/posts/:id` | Owner/Admin | Delete post |
| `GET` | `/api/v1/public/landing` | None | Landing page data |
| `GET` | `/api/v1/avatar/:username` | None | SVG avatar |
| `GET` | `/api/v1/admin/dashboard/stats` | Admin | Dashboard stats |
| `GET` | `/api/v1/admin/dashboard/recent-posts` | Admin | Recent posts |
| `GET` | `/api/health` | None | Health check |
