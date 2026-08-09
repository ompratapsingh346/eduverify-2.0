# 🎓 EduVerify 2.0 — AI-Powered Smart Attendance Management System

EduVerify 2.0 is an enterprise-grade academic attendance verification platform featuring:
- 📱 **Student App** (React, Tailwind CSS v4, Camera QR Scanner, Real Geolocation GPS, Motion Liveness)
- 👨‍🏫 **Faculty App** (React, Real SVG QR Generator with 30s Refresh, Live Class Attendance Room)
- 🏛️ **Admin Panel** (React, Full Academic & User Management, Analytics, Audit Logs)
- ⚡ **Backend Engine** (Node.js, Express, MongoDB, JWT Auth, RBAC, Haversine Geofence, Biometric Liveness)

---

## 🏗️ Project Architecture

```text
new2.0/
├── admin-panel/   # Admin Dashboard Frontend (Vite + React)
├── faculty-app/   # Faculty Application Frontend (Vite + React)
├── student-app/   # Student Application Frontend (Vite + React)
├── server/        # Express + Node.js + MongoDB API Backend
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Backend Server Setup
```bash
cd server
npm install
node src/utils/seed.js   # Seed initial database
npm run dev              # Starts Express API server on http://localhost:5000
```

### 2. Admin Panel Setup
```bash
cd admin-panel
npm install
npm run dev              # Starts Admin Panel on http://localhost:5179
```

### 3. Faculty App Setup
```bash
cd faculty-app
npm install
npm run dev              # Starts Faculty App on http://localhost:5177
```

### 4. Student App Setup
```bash
cd student-app
npm install
npm run dev              # Starts Student App on http://localhost:5173
```

---

## 🛡️ Verification Security Pipeline

```text
[ Classroom SVG QR Scan ] ➔ [ Real GPS Geofence (100m) ] ➔ [ Auto Left-Right Face Liveness ] ➔ [ MongoDB Attendance Record (PRESENT) ]
```

---

## 📝 License
MIT License. Created for University Smart Campus Governance.
