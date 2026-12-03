# NEXUSHACK 2027 — Premium Animated Hackathon Registration Platform

A full-stack, production-grade hackathon registration platform built with a futuristic dark-neon glassmorphic UI, multi-step team registration, role-based authentication for Teams and Organizers, an interactive Admin Analytics Console, and automated Google Sheets synchronization.

---

## Project Overview

- **Project Name:** NEXUSHACK 2027 Platform
- **Description:** An end-to-end hackathon management and team registration web application designed like a modern developer-first SaaS product rather than a static form.
- **Purpose:** Streamline team onboarding, enforce configurable team size & uniqueness rules, synchronize every verified registration directly to Google Sheets, and empower organizers with real-time analytics, approval workflows, exports, and broadcasts.
- **Main Features:**
  - Futuristic animated landing page with particle constellation, live countdown, interactive track/problem modals, schedule timeline, prizes, sponsors, and FAQ accordion.
  - 3-step dynamic Team Registration Wizard with real-time validation, configurable team sizes, idempotency protection, unique `NXH-2027-XXXXXX` Registration IDs, and confetti celebration.
  - Automatic backend synchronization to Google Sheets (supports both **Google Sheets API v4 Service Account** and **Google Apps Script Web App**, plus a local CSV ledger for zero-config development).
  - Role-Based Authentication (`HttpOnly` JWT cookies + bcrypt password hashing) separating **Team Portal** and **Admin Console**.
  - Full-featured Admin Command Console with Recharts analytics, search/filter, approve/reject/edit/delete actions, CSV & Excel (`.xlsx`) exports, participant directory, announcements, and platform settings.

---

## Screenshots

| View | Preview Placeholder |
| :--- | :--- |
| **Homepage** | `![Homepage](./docs/screenshots/homepage.png)` *(Add screenshot after deployment)* |
| **Registration Page** | `![Registration Page](./docs/screenshots/register.png)` *(3-step team wizard + confetti success)* |
| **Login Page** | `![Login Page](./docs/screenshots/login.png)` *(Unified Team & Admin role switcher)* |
| **Team Dashboard** | `![Team Dashboard](./docs/screenshots/team-dashboard.png)` *(Status tracker, roster editor, announcements)* |
| **Admin Dashboard** | `![Admin Dashboard](./docs/screenshots/admin-dashboard.png)` *(Analytics charts, team management, CSV/XLSX export)* |

---

## Tech Stack

### Frontend
- **React 19** + **Vite**
- **Tailwind CSS v4**
- **Framer Motion** (page transitions, modals, step reveals, micro-interactions)
- **Lucide React** (modern vector iconography)
- **React Router DOM v7**
- **Recharts** (area, donut, and bar analytics charts)
- **Canvas Confetti** (registration confirmation celebration)

### Backend
- **Node.js** + **Express.js** (REST APIs)
- **SQLite** via built-in `node:sqlite` (`DatabaseSync` with ACID transactions)
- **Zod** (strict server-side schema validation)
- **bcryptjs** + **JSON Web Tokens (`jsonwebtoken`)** in `HttpOnly` cookies
- **Helmet**, **CORS**, **express-rate-limit**
- **googleapis** (Google Sheets API v4) & **SheetJS (`xlsx`)** (CSV & Excel export)

---

## Features

1. **Landing Page:** Responsive navbar, animated hero + live countdown, about telemetry, clickable track problem statement modals, 5-phase timeline, prize tiers, sponsors, and FAQ accordion.
2. **Team Registration:** Configurable min/max team size, dynamic member add/remove, email & phone format validation, duplicate team name/email prevention, idempotency key duplicate-submit guard, and atomic Google Sheets sync before showing confirmation.
3. **Team Portal (`/team`):** View Registration ID, approval status, review notes, organizer announcements, update permitted team/member info, and change password.
4. **Admin Command Console (`/admin`):**
   - KPI cards (Total Registrations, Total Participants, Total Colleges, Approved, Pending).
   - Interactive analytics charts (Registration Velocity, Status Breakdown, Top Colleges).
   - Search by team name or Registration ID; filter by college and status.
   - Inspect full roster, Approve/Reject with review notes, Edit details, Delete with confirmation modal.
   - Export all registrations to `.csv` or `.xlsx` (passwords are never exported or sent to Google Sheets).
   - Broadcast priority announcements and configure team size / registration deadlines / test Google Sheets connectivity.

---

## Project Structure

```text
nexushack-platform/
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── api/client.js
│       ├── context/AuthContext.jsx
│       ├── hooks/
│       │   ├── useCountdown.js
│       │   └── useToast.js
│       ├── layouts/
│       │   ├── DashboardLayout.jsx
│       │   └── PublicLayout.jsx
│       ├── services/
│       │   ├── adminService.js
│       │   ├── authService.js
│       │   └── registrationService.js
│       ├── styles/index.css
│       ├── components/
│       │   ├── common/      # AnimatedBackground, GlassCard, GlowButton, Modal, Navbar, Footer, etc.
│       │   ├── landing/     # HeroSection, AboutSection, ThemesSection, TimelineSection, PrizesSection, SponsorsSection, FaqSection
│       │   ├── registration/# StepIndicator, TeamInfoStep, MembersStep, ReviewStep, SuccessScreen
│       │   └── admin/       # StatsCards, AnalyticsCharts, TeamsTable, TeamDetailModal, TeamEditModal, MembersDirectory, AnnouncementsPanel, SettingsPanel
│       └── pages/
│           ├── HomePage.jsx
│           ├── RegisterPage.jsx
│           ├── LoginPage.jsx
│           ├── TeamDashboardPage.jsx
│           ├── AdminDashboardPage.jsx
│           └── NotFoundPage.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── apps-script/Code.gs
    ├── scripts/
    │   ├── seedAdmin.js
    │   └── testE2E.js
    └── src/
        ├── app.js
        ├── server.js
        ├── config/env.js
        ├── db/
        │   ├── database.js
        │   └── schema.sql
        ├── middleware/
        │   ├── auth.js
        │   ├── errorHandler.js
        │   ├── rateLimiter.js
        │   └── validate.js
        ├── services/
        │   ├── googleSheets.js
        │   └── registrationService.js
        └── routes/
            ├── adminRoutes.js
            ├── authRoutes.js
            ├── publicRoutes.js
            ├── registrationRoutes.js
            └── teamRoutes.js
```

---

## Installation & Setup

### Prerequisites
- **Node.js v22.5+** (recommended **v24+** or **v26+**, uses built-in `node:sqlite`)
- **npm v10+**

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/amardeep775/nexushack-platform.git
cd nexushack-platform
npm run install:all
```

### 2. Configure Environment Variables

Copy the example environment file to `.env` (or `server/.env`):

```bash
cp .env.example .env
```

Edit `.env` with strong secrets and your Google Sheets configuration (see `.env.example` for all supported variables).

---

## Environment Variables

See [`.env.example`](./.env.example) for the complete template. Key variables:

| Variable | Description |
| :--- | :--- |
| `PORT` | Express API port (default `5001`) |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS (default `http://localhost:5173`) |
| `JWT_SECRET` | Cryptographically random secret for signing JWT cookies |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial administrator login credentials seeded by `npm run seed:admin` |
| `GOOGLE_SHEETS_MODE` | `service_account`, `apps_script`, or `local_ledger` |
| `GOOGLE_SPREADSHEET_ID` | Target Google Sheet ID (for `service_account` mode) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email with Editor access to the sheet |
| `GOOGLE_PRIVATE_KEY` | Service account private key (with `\n` newlines) |
| `GOOGLE_APPS_SCRIPT_URL` | Deployed Google Apps Script Web App URL (for `apps_script` mode) |
| `GOOGLE_APPS_SCRIPT_SECRET` | Shared secret matching `APPS_SCRIPT_SECRET` in Apps Script |

---

## Google Sheets Configuration

Every registration inserts the following 11 columns (passwords are **never** sent to Google Sheets):

`Registration ID` | `Registration Date and Time` | `Team Name` | `Team Leader Name` | `Team Leader Email` | `Team Leader Phone` | `College Name` | `All Team Members' Names` | `All Team Members' Emails` | `All Team Members' Phone Numbers` | `Registration Status`

### Option A: Google Sheets API (Service Account) — Recommended for Production
1. Open [Google Cloud Console](https://console.cloud.google.com/), create a project, and enable the **Google Sheets API**.
2. Create a **Service Account** and generate a JSON key.
3. Share your target Google Sheet with the Service Account's `client_email` as **Editor**.
4. Copy the Spreadsheet ID from its URL (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
5. Set in `.env`:
   ```env
   GOOGLE_SHEETS_MODE=service_account
   GOOGLE_SPREADSHEET_ID=your-spreadsheet-id
   GOOGLE_SHEET_NAME=Registrations
   GOOGLE_SERVICE_ACCOUNT_EMAIL=your-sa@project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

### Option B: Google Apps Script Web App
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Paste the contents of [`server/apps-script/Code.gs`](./server/apps-script/Code.gs).
3. In **Project Settings → Script Properties**, add `APPS_SCRIPT_SECRET` matching your `.env`.
4. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone*).
5. Set in `.env`:
   ```env
   GOOGLE_SHEETS_MODE=apps_script
   GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/.../exec
   GOOGLE_APPS_SCRIPT_SECRET=your-shared-secret
   ```

### Option C: Local Development Ledger (`local_ledger`)
For instant local testing without Google Cloud credentials, keep `GOOGLE_SHEETS_MODE=local_ledger`. Rows are written atomically to `server/data/sheets_ledger.csv` with the exact 11-column schema.

---

## Authentication Setup & Admin Account

- **Team Accounts:** Created automatically during team registration. Passwords are hashed with `bcryptjs` (12 salt rounds) and stored only in SQLite. Sessions use signed `HttpOnly` JWT cookies.
- **Admin Account:** Configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run:

```bash
npm run seed:admin
```

You can also verify the Google Sheets connection directly inside the Admin Console under **Settings → Verify Sheets Connection**.

---

## Running the Application

### Development Mode (Frontend + Backend concurrently)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001`

### End-to-End Integration Test Suite
```bash
npm run test:e2e
```

### Production Build & Start
```bash
npm run build
NODE_ENV=production npm start
```
In production, Express automatically serves the built Vite bundle from `client/dist`.

---

## Deployment

- **Single-Server (Render / Railway / Fly.io / VPS):**
  - Build command: `npm run install:all && npm run build`
  - Start command: `npm start`
  - Set `NODE_ENV=production`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and Google Sheets env vars in your host's secret manager.
- **Split Hosting (Vercel for `client/` + Render/Railway for `server/`):**
  - Set `VITE_API_URL=https://your-api-domain.com/api` in the frontend environment and `CLIENT_ORIGIN=https://your-frontend-domain.com` on the backend.

---

## GitHub

```bash
# Repository
# https://github.com/amardeep775/nexushack-platform

# Clone the repository
git clone https://github.com/amardeep775/nexushack-platform.git
cd nexushack-platform

# Push local changes to main
git add .
git commit -m "feat: update nexushack platform"
git push -u origin main
```

---

## Future Improvements

- Automated confirmation emails via Resend / Nodemailer upon team registration and approval.
- Live judging & scoring rubric module inside the Admin Console.
- GitHub / Devpost project submission portal during the 36-hour sprint.
- QR code check-in passes generated from each team's `registrationId`.

---

## Author

**Amardeep**

---

## License

Licensed under the [MIT License](./LICENSE).
