# EduVerify 2.0 — Backend Server Infrastructure

Node.js + Express + MongoDB backend infrastructure & authentication layer for the EduVerify 2.0 University Attendance System.

---

## 📁 Directory Structure

```text
server/
├── src/
│   ├── config/
│   │   ├── db.js             # Mongoose connection with fail-fast
│   │   └── env.js            # Environment configuration & validation
│   │
│   ├── controllers/
│   │   ├── auth.controller.js # Auth endpoints (login, refresh, logout, me)
│   │   └── health.controller.js # Health check handler
│   │
│   ├── middleware/
│   │   ├── authenticate.js   # Bearer JWT verification & req.user attachment
│   │   ├── authorize.js      # Role-Based Access Control (RBAC) middleware
│   │   ├── errorHandler.js   # Global JSON error handler
│   │   ├── notFound.js       # 404 route handler
│   │   └── rateLimiter.js    # Express rate limiters (general & auth)
│   │
│   ├── models/               # 16 Mongoose Schemas & Registry
│   │   ├── index.js          # Central model exporter & schema registry
│   │   ├── User.js
│   │   ├── StudentProfile.js
│   │   ├── FacultyProfile.js
│   │   ├── Department.js
│   │   ├── Course.js
│   │   ├── Class.js
│   │   ├── Subject.js
│   │   ├── Room.js
│   │   ├── Enrollment.js
│   │   ├── FacultyAssignment.js
│   │   ├── Timetable.js
│   │   ├── AttendanceSession.js
│   │   ├── AttendanceRecord.js
│   │   ├── Notification.js
│   │   ├── AuditLog.js
│   │   └── RefreshToken.js   # Opaque refresh tokens with rotation & TTL
│   │
│   ├── routes/               # API Router modules
│   │   ├── health.routes.js  # GET /api/health
│   │   ├── auth.routes.js    # POST /login, POST /refresh, POST /logout, GET /me
│   │   ├── student.routes.js
│   │   ├── faculty.routes.js
│   │   ├── admin.routes.js
│   │   └── test.routes.js   # Temporary dev routes for role verification
│   │
│   ├── services/
│   │   └── auth.service.js   # Authentication business logic & rotation
│   │
│   ├── utils/
│   │   ├── AppError.js       # Custom operational error class
│   │   ├── jwt.js            # Access token generation & verification
│   │   ├── password.js       # bcrypt hashing & verification
│   │   ├── refreshToken.js   # Crypto random generator & SHA-256 hash
│   │   ├── response.js       # Standardized response envelopes
│   │   ├── seed.js           # Development database seeder
│   │   └── test-auth-matrix.js # 18-point automated test matrix runner
│   │
│   ├── app.js                # Express app setup & middleware pipeline
│   └── server.js             # Application entry point & DB startup
│
├── .env.example              # Template for environment configuration
├── .gitignore
├── package.json
└── README.md
```

---

## 🛠️ Prerequisites

- **Node.js**: v18.0.0 LTS or higher
- **MongoDB**: v6.0 or higher running on `mongodb://localhost:27017`

---

## ⚙️ Environment Configuration

Create a `.env` file in the `server/` root (or copy `.env.example`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/eduverify

JWT_ACCESS_SECRET=your_jwt_access_secret_here
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_STUDENT_URL=http://localhost:5173
CLIENT_FACULTY_URL=http://localhost:5177
CLIENT_ADMIN_URL=http://localhost:5179

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

---

## 🔐 Authentication & Authorization API Endpoints

### 1. Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@eduverify.local",
  "password": "password123"
}
```
**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "4a28f...",
    "user": {
      "id": "66b5c...",
      "name": "Local Student",
      "email": "student@eduverify.local",
      "role": "STUDENT",
      "isActive": true
    }
  }
}
```

### 2. Token Refresh (With Automatic Token Rotation)
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "4a28f..."
}
```

### 3. Logout (Revokes Refresh Token)
```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "4a28f..."
}
```

### 4. Authenticated User Identity & Profile
```http
GET /api/auth/me
Authorization: Bearer <ACCESS_TOKEN>
```
*Enriches response with `StudentProfile` or `FacultyProfile` automatically.*

---

## 🔒 Security Notes & Architecture Decisions

1. **Access Token Lifetime**: 15 minutes (`JWT_ACCESS_EXPIRES_IN=15m`).
2. **Refresh Token Lifetime**: 7 days (`JWT_REFRESH_EXPIRES_IN=7d`).
3. **Refresh Token Security**: Refresh tokens are cryptographically secure 256-bit random hex strings. Only their **SHA-256 hashes** are stored in MongoDB (`RefreshToken` model). Reusing an old/revoked refresh token returns `HTTP 401 INVALID_REFRESH_TOKEN`.
4. **Token Storage Note**: For development, refresh tokens are passed in request bodies as defined. The codebase architecture allows seamless transition to `HttpOnly`, `Secure`, `SameSite` cookies in production.
5. **No Parameter Trust**: Role and User ID are **NEVER** trusted from request bodies for authorization; they are strictly retrieved from verified JWT payloads (`req.user`) and MongoDB.
6. **No Secret Leakage**: `passwordHash`, `tokenHash`, and internal database keys are never exposed in API responses or JWT payloads.

---

## 🔑 Local Development Credentials (LOCAL DEVELOPMENT ONLY)

| Role | Email | Password |
|---|---|---|
| 👤 **Admin** | `admin@eduverify.local` | `password123` |
| 👨‍🏫 **Faculty** | `faculty@eduverify.local` | `password123` |
| 🎓 **Student** | `student@eduverify.local` | `password123` |

*Run `npm run seed` to populate local development accounts.*

---

## 🧪 Testing

Run the automated test matrix runner:
```bash
node src/utils/test-auth-matrix.js
```
*Executes all 18 authentication, refresh rotation, logout, and role authorization RBAC tests.*
