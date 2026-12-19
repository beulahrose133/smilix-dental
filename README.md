# Smilix Dental Multispeciality Hospital — Navalur, Chennai

Full-stack responsive healthcare web platform & appointment management system built with **React (Vite) + Tailwind CSS + Framer Motion + GSAP + Lenis + Recharts** and **Node.js + Express + MongoDB + JWT**.

---

## Key Features

### Patient Experience
- **Modern Healthcare UI/UX**: High-contrast White (`#FFFFFF`), Sky Blue (`#E0F2FE` / `#0284C7`), and Clinical Teal (`#0D9488`) healthcare theme, shrinking glassmorphism navbar, `Ctrl+K` command palette, Lenis smooth scroll, and mobile sticky **Book Now** bar.
- **8 Multispeciality Treatment Pages**: Dental Implants, Root Canal (RCT), Teeth Whitening, Braces & Aligners, Smile Makeover, Kids Dentistry, Cosmetic Dentistry, and Tooth Extraction — with category filtering, comparison matrix, Smile Quiz, and before/after drag slider.
- **5-Step Appointment Wizard**: Live specialist slot lookup (`GET /api/appointments/slots`), past-date blocking, double-booking prevention, Indian 10-digit phone validation, `localStorage` draft recovery, confetti confirmation, QR check-in code, `.ics` Add-to-Calendar export, WhatsApp share, and print-friendly receipt.
- **Track Booking ID**: Patients can look up live booking status via `SMX-2026-XXXXX`.
- **Contact & Maps**: Navalur OMR location map, WhatsApp Care Desk, and DB-backed contact form.

### Admin Portal (`/admin`)
- **JWT Protected Command Desk**: Secure login (`httpOnly` cookie + Bearer JWT).
- **Analytics Overview**: Total, Today, Pending, Confirmed, Completed, Cancelled counters + Recharts 7-day trend & treatment breakdown donut chart + Today's schedule.
- **Appointments Management**: Switch seamlessly between **Table**, **By Date**, and **Kanban** views with search (name/phone/ID), status/date/doctor/treatment filters, bulk status updates, pagination, and CSV export.
- **Doctors & Treatments CRUD + Messages Inbox**: Full management of specialists, treatment catalog, and patient inquiries.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Framer Motion, GSAP, Lenis, React Hook Form + Zod, Axios, Recharts, Lucide Icons, Canvas Confetti, QRCode.react.
- **Backend**: Node.js, Express 4, MongoDB (Mongoose), JWT, Bcryptjs, Helmet, CORS, Express Rate Limit, Express Validator, Express Mongo Sanitize, Nodemailer (optional).

---

## Folder Structure

```text
smilix-dental/
├── client/                  # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── components/      # ui/, layout/, home/
│       ├── context/         # AuthContext, ThemeContext, ToastContext
│       ├── data/            # Navalur clinic info, FAQs, Smile Quiz
│       ├── hooks/           # Lenis scroll, reduced-motion hook
│       ├── layouts/         # PublicLayout, AdminLayout
│       ├── pages/           # Public pages + admin/*
│       ├── services/        # Axios API client & resource services
│       └── utils/           # Formatters, .ics calendar & CSV exporters
├── server/                  # Node + Express REST API
│   ├── config/              # env.js, db.js (MongoDB + optional dev fallback)
│   ├── controllers/         # Auth, Treatments, Doctors, Appointments, Contacts
│   ├── middleware/          # JWT auth, validation, rate limiters, error handler
│   ├── models/              # Mongoose schemas & atomic Counter
│   ├── routes/              # REST route definitions
│   ├── seed/                # seedData.js & seed.js
│   └── utils/               # asyncHandler, AppError, generateBookingId, sendEmail
├── .gitignore
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- Node.js `v18+` (tested on `v26.13.1`)
- MongoDB Atlas URI or local MongoDB (in development, if `ALLOW_MEMORY_DB=true` and local `mongod` is not running, the server automatically starts an in-memory MongoDB instance and seeds initial data).

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update MONGO_URI & JWT_SECRET in .env
npm run seed
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Admin Credentials (Seeded)
- **URL**: `http://localhost:5173/admin/login`
- **Email**: `admin@smilix.com`
- **Password**: `Admin@123`

---

## REST API Endpoints

### Public
- `GET /api/health` — API health check
- `GET /api/treatments` — List treatments (supports `category`, `search`, `featured`)
- `GET /api/treatments/:slug` — Treatment detail
- `GET /api/doctors` — List doctors (supports `specialization`)
- `GET /api/appointments/slots?date=YYYY-MM-DD&doctor=id` — Live slot availability
- `POST /api/appointments` — Create booking & return `SMX-YYYY-XXXXX`
- `GET /api/appointments/track/:bookingId` — Track appointment status
- `POST /api/contact` — Submit contact inquiry

### Admin (JWT Protected)
- `POST /api/auth/login` | `GET /api/auth/me` | `POST /api/auth/logout`
- `GET /api/admin/stats` — Dashboard KPIs & charts
- `GET /api/admin/appointments` — Search, filter, sort, paginate
- `GET /api/admin/appointments/:id` — Detailed view & status history
- `PATCH /api/admin/appointments/:id/status` — Update status
- `PUT /api/admin/appointments/:id` | `DELETE /api/admin/appointments/:id`
- `GET /api/admin/contacts` | `PATCH /api/admin/contacts/:id/read` | `DELETE /api/admin/contacts/:id`
- `GET/POST /api/admin/treatments` | `PUT/DELETE /api/admin/treatments/:id`
- `GET/POST /api/admin/doctors` | `PUT/DELETE /api/admin/doctors/:id`

---

## Deployment Guide

- **Database**: Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), copy the connection string into `MONGO_URI`, set `ALLOW_MEMORY_DB=false`, and run `npm run seed` once against Atlas.
- **Backend (Render / Railway)**: Deploy `server/` with root command `npm start`, setting `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL=https://your-frontend.vercel.app`.
- **Frontend (Vercel / Netlify)**: Deploy `client/` with build command `npm run build`, output directory `dist`, and environment variable `VITE_API_URL=https://your-api.onrender.com/api`. SPA rewrites are preconfigured in `client/vercel.json` and `client/public/_redirects`.

### Live Deployment Links
- Frontend: _Add Vercel/Netlify URL after deploy_
- Backend API: _Add Render/Railway URL after deploy_

---

## Screenshots Checklist
- [ ] Home Page (Hero, Trust Metrics, Treatments, Before/After Slider, Doctors, Timings)
- [ ] Treatments Catalog + Comparison Table & Treatment Detail Page
- [ ] Doctors Directory + Specialist Drawer Modal
- [ ] 5-Step Booking Wizard & Confetti Receipt + Track Booking ID
- [ ] Admin Dashboard Overview & Recharts Analytics
- [ ] Admin Appointments (Table / By Date / Kanban) & Appointment Detail Page
- [ ] Contact Page (Navalur Map, WhatsApp Desk & Inquiry Form)
- [ ] Mobile Responsive View with Sticky Book Now Bar
