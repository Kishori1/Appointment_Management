# CarePulse — Healthcare Appointment Management System

Full-stack appointment scheduling platform built with **React**, **Node.js / Express**, **PostgreSQL**, **Stripe**, and **Nodemailer**.

## Features

- **Role-Based Portals:** Patient, Doctor (invite-gated / admin-onboarded), and Admin dashboards backed by JWT authentication and RBAC middleware.
- **Conflict-Free Slot Scheduling:** Dynamic slot generation per doctor weekday schedule and leave dates, enforced at the database level with a PostgreSQL partial unique index (`idx_unique_active_doctor_slot`).
- **Doctor Clinical Workspace:** Manage weekly working hours, block leave days, review assigned visits, and record consultation notes & prescriptions.
- **Stripe Payments & Webhooks:** Server-side PaymentIntent verification (`/api/payments/save-payment`) and raw-body Stripe webhook support (`/api/payments/webhook`).
- **Automated Daily Reminders:** `node-cron` daily reminder job (`09:00`) with `reminder_sent` deduplication and clean `SIGINT`/`SIGTERM` shutdown.
- **Security & Reliability Hardening:** Helmet headers, auth rate limiting (`express-rate-limit`), `100kb` JSON body cap, numeric param validation, constant-time secret comparison, DB-backed `/api/health` (`SELECT 1`), and graceful shutdown.

## Local Development Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 17 (or Docker)

### 1. Backend
```bash
cd appointment-backend
cp .env.example .env   # fill in DB, JWT, ADMIN_SECRET_KEY, DOCTOR_INVITE_SECRET, Stripe, and email settings
npm install
npm run migrate
npm start
```

### 2. Frontend
```bash
cd appointment-frontend
cp .env.example .env   # set REACT_APP_API_URL and REACT_APP_STRIPE_PUBLISHABLE_KEY
npm install
npm start
```

## Running With Docker Compose

```bash
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- PostgreSQL: `localhost:5432`

## Automated Tests

```bash
# Backend unit & controller tests
cd appointment-backend
npm test

# Frontend tests & production build
cd appointment-frontend
CI=true npm test -- --watchAll=false
npm run build
```
