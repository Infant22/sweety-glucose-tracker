# Sweety – Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, and **PostgreSQL + Prisma ORM**. It helps diabetes patients securely record up to four blood glucose readings per day across mealtime slots, manage their entries, and review daily, month-to-date, and previous-month reports.

---

## Features

- **User Authentication**
  - Register with name, email, and password (case-insensitive email uniqueness, passwords hashed with `bcrypt`).
  - Log in with email and password to receive a signed JWT (`Authorization: Bearer <token>`).
  - Session persistence in the browser via `localStorage` and `GET /api/auth/me`.
  - Strict per-user data isolation—users can only view, create, update, delete, and report on their own readings.
- **Blood Glucose Reading Management (CRUD)**
  - Add, view, edit, and delete readings with a date, mealtime slot (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`), and integer value in `mg/dL`.
  - Validation enforced on both frontend and backend (and reinforced by PostgreSQL constraints):
    - Glucose value is required and must be a whole number between `40` and `600` mg/dL.
    - Future dates are prohibited.
    - Only one reading per slot per user per day.
    - Maximum of `4` readings per user per day.
- **Reports**
  - **Daily** (for any selected date, defaulting to today)
  - **Month-to-date** (1st of the current month through today)
  - **Previous month** (1st through the last day of the previous calendar month)
  - Displays highest, lowest, average (rounded to 1 decimal place), total count, and individual reading entries (including slot breakdown).
  - Friendly empty state when no readings exist in the selected range.

---

## Technology Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`)
- **Backend:** Node.js (ES Modules), Express 5, `cors`, `dotenv`
- **Database & ORM:** PostgreSQL, Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- **Authentication & Security:** `bcrypt`, `jsonwebtoken`
- **Linting:** `oxlint` (frontend)

---

## Project Structure

```text
sweety-glucose-tracker/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppHeader.jsx
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── PasswordInput.jsx
│   │   │   ├── ReadingFormModal.jsx
│   │   │   ├── ReadingsList.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   └── ReportsView.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── readingHelpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   │   └── 20261112074806_init/
│   │   │       └── migration.sql
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── readingController.js
│   │   │   └── reportController.js
│   │   ├── lib/
│   │   │   └── prisma.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── readingRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── readingService.js
│   │   │   └── reportService.js
│   │   ├── utils/
│   │   │   └── readingValidation.js
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   ├── prisma7.config.ts
│   └── server.js
├── .gitignore
└── README.md
```

---

## Prerequisites

Make sure the following are installed on your machine:

- **Node.js** (v20+ recommended; developed and verified with Node `v24.18.0` and npm `11.16.0`)
- **PostgreSQL** (local PostgreSQL server running on port `5432`, or a reachable PostgreSQL instance)
- **Git**

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd sweety-glucose-tracker
```

### 2. Install dependencies

Install backend and frontend dependencies in separate steps:

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Create the PostgreSQL database

Create a PostgreSQL database named `sweety_db` (via **pgAdmin 4** or `psql`):

```sql
CREATE DATABASE sweety_db;
```

### 4. Configure environment variables

The `.env.example` files are templates only. Copy them to real `.env` files (which are excluded from Git by `.gitignore`) and fill in your local values.

**Backend (`server/.env`):**

```bash
cd server
cp .env.example .env
```

*(On Windows PowerShell, use `Copy-Item .env.example .env`.)*

Update `server/.env` with your PostgreSQL credentials and a strong random `JWT_SECRET`:

```env
PORT=5000
CLIENT_ORIGIN="http://localhost:5173"
DATABASE_URL="postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET="your-long-random-secret-string"
JWT_EXPIRES_IN="7d"
```

> **Tip:** You can generate a secure random `JWT_SECRET` locally with:
> `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

**Frontend (`client/.env`):**

```bash
cd ../client
cp .env.example .env
```

Ensure `client/.env` points to the backend URL:

```env
VITE_API_URL=http://localhost:5000
```

### 5. Run Prisma migrations and generate the client

From the `server/` directory:

```bash
cd server
npx prisma migrate deploy
npx prisma generate
```

*(For local development where you want Prisma to check/apply schema changes interactively, `npx prisma migrate dev` also works.)*

### 6. Seed the database (Demo user + sample readings)

From the `server/` directory:

```bash
npm run db:seed
```

This safely upserts the demo user and 20 realistic sample readings across recent dates and the previous calendar month. Running `npm run db:seed` multiple times is safe and will not duplicate data or affect other users.

---

## Running the Application

Start the backend and frontend in **two separate terminals**:

**Terminal 1 – Backend API (`http://localhost:5000`):**

```bash
cd server
npm start
```

**Terminal 2 – Frontend Client (`http://localhost:5173`):**

```bash
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Login Credentials

After running `npm run db:seed`, you can sign in immediately with:

- **Email:** `demo@sweety.com`
- **Password:** `SweetyDemo123`

---

## API Reference

All protected endpoints require the `Authorization: Bearer <token>` header.

### Health

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Confirms the Express server is running |

### Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | No | Register with `{ name, email, password }` |
| `POST` | `/api/auth/login` | No | Log in with `{ email, password }`; returns `{ token, user }` |
| `GET` | `/api/auth/me` | Yes | Returns the currently authenticated user (`{ user }`) |

### Glucose Readings

Valid `slot` values: `MORNING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`.  
Valid `date` format: `YYYY-MM-DD` (cannot be in the future).  
Valid `value`: integer between `40` and `600`.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/readings` | Yes | List all readings for the authenticated user (newest date first) |
| `POST` | `/api/readings` | Yes | Create a reading `{ date, slot, value }` |
| `PUT` | `/api/readings/:id` | Yes | Update an existing reading owned by the user `{ date, slot, value }` |
| `DELETE` | `/api/readings/:id` | Yes | Delete a reading owned by the user |

### Reports

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports?period=daily&date=YYYY-MM-DD` | Yes | Daily summary + readings for the selected date (defaults to today if `date` is omitted) |
| `GET` | `/api/reports?period=month-to-date` | Yes | Summary + readings from the 1st of the current month through today |
| `GET` | `/api/reports?period=previous-month` | Yes | Summary + readings for the entire previous calendar month |

---

## Testing & Verification

### Frontend checks

From `client/`:

```bash
npm run lint
npm run build
```

### Backend & API checks

An automated test runner (`npm test`) has not been configured in `server/package.json` yet. To verify the backend manually while `npm start` is running in `server/`:

1. Verify health endpoint:
   ```bash
   curl http://localhost:5000/api/health
   ```
2. Verify schema & migration status from `server/`:
   ```bash
   npx prisma validate
   npx prisma migrate status
   ```
3. Exercise the full user flow in the browser at `http://localhost:5173` (sign up or log in with the demo account, add/edit/delete readings, test validation messages, and switch between Daily, Month-to-date, and Previous month reports).

---

## Screenshots

### Login Screen
![Sweety Login Screen](docs/screenshots/login.png)
*Editorial login screen with the daily glucose rhythm illustration, accessible password toggle, and link to registration.*

### Dashboard & Readings List
![Sweety Dashboard](docs/screenshots/dashboard.png)
*Authenticated dashboard showing today's date, daily reading progress, and recent readings with Edit and Delete actions.*

### Log a Reading Modal
![Log a Reading Modal](docs/screenshots/add-reading.png)
*Modal form for recording a blood glucose reading by date, mealtime slot, and value (40–600 mg/dL).*

### Daily Report
![Daily Glucose Report](docs/screenshots/daily-report.png)
*Daily report displaying Average, Highest, Lowest, total count, and slot-by-slot readings for the selected date.*

### Month-to-Date Report
![Month-to-Date Glucose Report](docs/screenshots/monthly-report.png)
*Month-to-date report summarizing readings from the 1st of the month through today.*

---

## Notes (Assumptions & Future Improvements)

### Assumptions & Design Decisions

- **Date-only storage (`@db.Date`):** Glucose reading dates are stored as PostgreSQL `DATE` values and handled as `YYYY-MM-DD` calendar strings (parsed at UTC midnight on the backend) so timezone differences never shift a reading onto the wrong day.
- **Local "today" boundary:** "Date cannot be in the future" and default report dates use the server/client calendar `YYYY-MM-DD` rather than UTC timestamps.
- **Validation at every layer:** Input rules (required value, integer `40–600`, max 4 readings/day, 1 reading per slot/day, no future dates) are validated in the React UI, enforced in the Express API with user-friendly messages, and backed by PostgreSQL unique constraints (`@@unique([userId, date, slot])`).
- **Empty report statistics:** When a report period has `0` readings, the API returns `null` for `highest`, `lowest`, and `average`, and `0` for `count`, which the UI renders as a friendly empty state rather than misleading zeroes.

### What I Would Improve With More Time

- Add automated backend integration tests (e.g., Vitest/Jest + Supertest) and React Testing Library component tests for forms and reports.
- Add pagination (`?page=1&limit=20`) to `GET /api/readings` for users with long reading histories.
- Add a monthly trend line chart (e.g., Recharts) on the Reports screen.
- Add a `docker-compose.yml` to spin up PostgreSQL, the Express API, and the Vite client with a single command.
