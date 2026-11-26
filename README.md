# CredVault - Certificate Issuing & Verification Platform

A full-stack certificate platform built during the ELEVATE SDE Internship.

- **Frontend** (this repo): React + Vite + Tailwind CSS (ELEVATE Task 2)
- **Backend:** Node.js + Express + SQLite, in the [ELEVATE-SDE-Task-3](https://github.com/Nandish2005-maker/ELEVATE-SDE-Task-3) repo (ELEVATE Task 3)

> The `main` branch is the original Task 2 prototype with dummy data. This branch (`feature/backend-integration`) connects the same screens to the real backend API.

## What it does

**Citizens / public**
- Request a certificate and receive an Application ID
- Track an application by ID
- Verify a certificate by ID (Valid / Revoked / Not Found)

**Admin**
- Log in (JWT token issued by the backend)
- View all applications, then Issue (creates a certificate) or Reject (with an optional reason)
- View all certificates and Revoke them

All data now lives in the backend's SQLite database, so it is shared and survives restarts.

## Getting Started

Requires [Node.js](https://nodejs.org/) 22.13 or newer. You need two terminals.

**1. Start the backend**

```bash
git clone https://github.com/Nandish2005-maker/ELEVATE-SDE-Task-3.git
cd ELEVATE-SDE-Task-3
npm install
npm run seed
npm run dev          # API on http://localhost:5000
```

**2. Start the frontend**

```bash
git clone https://github.com/Nandish2005-maker/ELEVATE-SDE-Task-2.git
cd ELEVATE-SDE-Task-2
git checkout feature/backend-integration
npm install
npm run dev          # app on http://localhost:5173
```

The frontend calls `http://localhost:5000` by default. To use another address, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Demo

- **Admin login:** username `admin`, password `admin`
- **Sample data:** Application IDs `APP-0001` to `APP-0005`, Certificate IDs `CERT-0001` and `CERT-0002`

**Try the full flow:** submit a request, log in as admin, click Issue, verify the new certificate ID, then Revoke it and verify again. The application stays Approved while the certificate shows Revoked.

## How the frontend talks to the backend

All API calls are in `src/api/api.js`. After admin login, the token from the backend is stored and sent as `Authorization: Bearer <token>` on every admin request. If the token expires, the app returns to the login page. If the backend is not running, pages show a clear message instead of failing silently.

## Project Structure

```
src/
  api/          api.js (every backend call)
  components/   Navbar, FormInput, StatusBadge, ProtectedRoute
  context/      AuthContext (admin login and token)
  data/         states.js
  pages/        Home, Request, Track, Verify, AdminLogin, AdminApplications, AdminCertificates
  utils/        formatDate.js
```

## Screenshots

### Home
![Home](./screenshots/01-home.png)

### Request Certificate
![Request Certificate](./screenshots/02-request.png)

### Application Submitted
![Application Submitted](./screenshots/03-request-success.png)

### Track Application
![Track Application](./screenshots/04-track.png)

### Verify Certificate
![Verify Certificate](./screenshots/05-verify.png)

### Admin Login
![Admin Login](./screenshots/06-admin-login.png)

### Admin: Applications
![Admin Applications](./screenshots/07-admin-applications.png)

### Admin: Certificates
![Admin Certificates](./screenshots/08-admin-certificates.png)

## Author

Nandish S
