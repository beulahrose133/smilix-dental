# 🦷 Smilix Dental Multispeciality Hospital
Responsive full-stack website and appointment management system for Smilix Dental Multispeciality Hospital, Navalur, Chennai.

## 🔗 Links
- **Live website:** https://smilix-dental-theta.vercel.app
- **Backend API:** https://smilix-dental-4mxm.onrender.com
- **GitHub:** https://github.com/beulahrose133/smilix-dental
- **Demo video:** https://drive.google.com/file/d/16Ilcwgi-v_kDUIbYm4VmFdI_SQSCwmKc/view?usp=sharing

> The backend is on a free plan and sleeps when idle. The first load can take about 50 seconds.

## 🔑 Admin Access
- **URL:** https://smilix-dental-theta.vercel.app/admin/login
- **Email:** admin@smilix.com
- **Password:** Admin@123

## ✨ Features
- Home, About, Treatments (8 detail pages), Doctors, Booking and Contact pages
- Multi-step appointment booking with validation
- Past dates blocked, double-booking prevented
- Unique booking ID (SMX-2026-XXXXX) and booking tracking
- Admin dashboard: login, stats and charts, search by name or phone, filter by date and status, status updates (Pending, Confirmed, Completed, Cancelled), appointment details, contact inbox
- JWT authentication, protected admin routes
- Fully responsive (desktop, tablet, mobile)

## 🛠️ Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Framer Motion, React Router, Axios, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT, bcrypt |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## 📁 Folder Structure
```
smilix-dental/
├── client/   (React frontend: src/components, pages, layouts, hooks, services, utils)
└── server/   (Express backend: config, controllers, middleware, models, routes, seed, utils)
```

## ⚙️ Run Locally
**Prerequisites:** Node.js 18+, a MongoDB Atlas account (or local MongoDB)

**1. Clone**
```
git clone https://github.com/beulahrose133/smilix-dental.git
cd smilix-dental
```

**2. Backend**
```
cd server
npm install
```
Create `server/.env` (see `.env.example`):
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
Seed the database and start:
```
npm run seed
npm run dev
```

**3. Frontend** (new terminal)
```
cd client
npm install
```
Create `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
```
```
npm run dev
```
Open http://localhost:5173

## 🔌 API Endpoints
**Public**
- `GET /api/treatments`, `GET /api/treatments/:slug`
- `GET /api/doctors`, `GET /api/doctors/:id`
- `GET /api/appointments/slots?date=&doctor=`
- `POST /api/appointments`
- `GET /api/appointments/track/:bookingId`
- `POST /api/contact`

**Admin (JWT protected)**
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/admin/appointments`, `GET /api/admin/appointments/:id`
- `PATCH /api/admin/appointments/:id/status`
- `PUT /api/admin/appointments/:id`, `DELETE /api/admin/appointments/:id`
- `GET /api/admin/stats`
- `GET /api/admin/contacts`, `PATCH /api/admin/contacts/:id/read`, `DELETE /api/admin/contacts/:id`

## 🚀 Deployment
- **Database:** MongoDB Atlas (free M0 cluster)
- **Backend:** Render. Root directory `server`, build `npm install`, start `npm start`, with env vars set
- **Frontend:** Vercel. Root directory `client`, env var `VITE_API_URL`

## 👩‍💻 Author
Beulah  C