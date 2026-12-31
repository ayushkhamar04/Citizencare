# CivicFix

AI-powered citizen issue reporting platform. Citizens report civic problems
(potholes, garbage, water leaks, streetlights, etc.), an AI model suggests the
category from an uploaded photo, and the complaint is automatically routed to
the responsible government department. Officers manage and resolve
complaints; a public dashboard gives everyone visibility into what's pending,
in progress, and resolved.

This is a complete, production-shaped MERN scaffold: real Express routes and
Mongoose models on the backend, a React (Vite + Tailwind) frontend, JWT auth
with role-based access, Socket.io for live updates, and Cloudinary-backed
image uploads. It's wired for real MongoDB/Cloudinary/OpenAI credentials —
plug yours in and it runs end-to-end.

## Project structure

```
/server            Express API
  /config          DB, Cloudinary, and shared constants (categories, statuses...)
  /models          Mongoose schemas (User, Department, Complaint, Notification, Feedback, SupportVote)
  /middleware      auth, upload, error handling, validation
  /controllers     route handlers, one file per resource
  /routes          Express routers
  /services        AI classification, email, Socket.io
  /utils           tracking IDs, duplicate detection, department routing, seed script

/client            React app (Vite)
  /src/pages       one folder per role: citizen/, officer/, admin/, plus shared pages
  /src/components  Navbar, MapView, ComplaintCard, ImageUpload, etc.
  /src/context     AuthContext, SocketContext
  /src/services    axios wrappers per resource
```

## Prerequisites

- Node.js 18+
- A MongoDB database (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- A [Cloudinary](https://cloudinary.com) account (free tier is fine) for image uploads
- Optional: an OpenAI API key for AI image categorization (the app works fine without it — it just falls back to manual category selection)

## 1. Backend setup

```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, CLOUDINARY_* , and optionally OPENAI_API_KEY / SMTP_*
npm install
npm run seed   # creates all departments + a default admin (admin@civicfix.gov / Admin@123)
npm run dev    # starts on http://localhost:5000
```

**Change the default admin password immediately** after your first login —
it exists only to bootstrap the system.

## 2. Frontend setup

```bash
cd client
cp .env.example .env
npm install
npm run dev    # starts on http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5000`, so the two run
side by side without CORS headaches in development.

## 3. Try it out

1. Log in as admin (`admin@civicfix.gov` / `Admin@123`) → **Manage Users** →
   create an officer account and assign it to a department (departments are
   already seeded).
2. Register a citizen account, go to **Report Issue**, allow location
   access, upload a photo, and submit. If `OPENAI_API_KEY` is set, watch the
   category get auto-suggested; otherwise pick one manually.
3. Log in as the officer you created and move the complaint through
   Assigned → In Progress → Resolved, optionally attaching repair photos.
4. Back in the citizen account, verify the resolution and leave a rating.
5. Visit `/dashboard` (no login needed) to see the public transparency view.

## What's implemented vs. stubbed

**Fully implemented:** JWT auth for all three roles, complaint CRUD with
GPS + image upload, AI category suggestion with manual fallback, automatic
department routing, nearby-duplicate detection (MongoDB geospatial query),
complaint timeline, officer status updates + repair photos + comments,
citizen verification + feedback/ratings, real-time notifications via
Socket.io, email notifications via Nodemailer, admin user/department
management, and analytics/public dashboards backed by MongoDB aggregations.

**Stubbed or left as follow-up work** (noted in code where relevant):
SMS notifications, multilingual UI strings (the language *preference* is
stored per-user, but translated copy isn't wired up yet), PWA/offline sync,
QR code generation for tracking IDs, an FAQ chatbot, and PDF/Excel report
export. These were called out as "bonus" in the original spec and are
straightforward to layer on top of the existing API without restructuring
anything.

## Deployment notes

- **Frontend:** `npm run build` in `/client` produces a static `dist/`
  folder deployable to Vercel, Netlify, or any static host.
- **Backend:** deploy `/server` to Render, Railway, or similar; set the same
  environment variables from `.env.example` in your host's dashboard.
- **Database:** MongoDB Atlas connection string goes in `MONGO_URI`.
- **Images:** Cloudinary needs no extra deployment step — just valid API keys.

## Security notes already baked in

- Passwords hashed with bcrypt, never returned in API responses
- JWT-based auth with role middleware (`protect` + `authorize`)
- express-validator on write endpoints, centralized error handler
- Multer file-type/size validation before anything reaches Cloudinary
- Rate limiting on all `/api` routes
- Citizens can only see their own complaints; officers only their department's
