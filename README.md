# PrepAI — AI Interview Intelligence Platform

Enterprise-grade AI-powered interview preparation platform. Practice realistic technical interviews, get Gemini-powered feedback, upload resumes for ATS analysis, and track your progress with analytics.

---

## Repository Info (for GitHub)

| Field | Suggested value |
|-------|-----------------|
| **Repository name** | `prepai-interview-intelligence` |
| **Description** | AI-powered mock interview platform with company-specific prep, Gemini evaluation, resume intelligence, and performance analytics — built with React, Node.js, and MongoDB. |

**Alternative names:** `ai-interview-intelligence`, `prepai-platform`, `interview-ai-saas`

**Short description (GitHub, max ~350 chars):**
> PrepAI helps candidates ace IT interviews with AI-generated questions, real-time answer scoring via Google Gemini, resume ATS analysis, and analytics dashboards. Full-stack SaaS: React 19, Express 5, MongoDB Atlas, TypeScript.

**GitHub topics:** `ai`, `interview-prep`, `gemini`, `react`, `nodejs`, `mongodb`, `typescript`, `saas`, `fullstack`

---

## What Has Been Built (Progress Summary)

### Phase 1 — Enterprise Backend Architecture ✅

- **Node.js + Express 5 + TypeScript** with MVC + service layer
- **MongoDB / Mongoose** with 12+ schemas: User, Company, JobRole, InterviewSession, Question, Answer, AIReport, ResumeAnalysis, Analytics, AdminSettings, Notification, ActivityLog, RefreshToken, PrepInterview
- **Security:** Helmet, CORS, rate limiting, body sanitization (Express 5 compatible), compression, Winston logging
- **Socket.IO** scaffold for live interview rooms
- **Redis** client (optional, ready for queues)
- Centralized error handling, Zod env validation, async route handlers
- **Docker** compose file (optional — not required to run)

### Phase 2 — Authentication & User Management ✅

- Register, login, logout, logout-all
- JWT access tokens + httpOnly refresh cookie rotation
- Email verification & password reset flows (Nodemailer; logs to console in dev)
- Role-based access: `candidate`, `recruiter`, `admin`
- User profile APIs (get/update, change password)
- Activity logging on auth events

### Phase 3 — Frontend Foundation ✅

- **PrepAI UI** (React 19 + Vite + Tailwind CSS 4) — dark glassmorphism theme
- Pages: Dashboard, New Interview, Mock Interview, History, Analytics, Resume, Login, Register
- **InterviewAI UI** (TypeScript) — alternate foundation with React Router, Zustand, TanStack Query, Framer Motion
- Axios API client with JWT interceptors
- Protected routes and responsive layout

### Phase 4 — Partial (Dashboard & Analytics) ✅

- Analytics API: interview counts, average scores, score history, role/difficulty breakdown
- Dashboard loads interview list + analytics summary
- Recharts-ready frontend structure

### Phase 5 — Partial (Company Engine) ✅

- Company MongoDB model with hiring metadata (DSA weight, system design, behavioral focus, etc.)
- Seed script: **33 companies** (Google, Amazon, TCS, Flipkart, OpenAI, etc.)
- `npm run seed:companies`

### Phase 6 — AI Orchestration (Gemini) ✅

- **Google `@google/genai` SDK** integration
- AI-generated interview questions (role + difficulty + resume context)
- AI answer evaluation (score 1–10, feedback, strengths/improvements)
- AI resume analysis (ATS score, skills, suggestions, interview topics)
- PDF text extraction via `pdf-parse`
- Model fallback: `GEMINI_MODEL` → `gemini-2.5-flash` → `gemini-2.0-flash`
- `npm run test:gemini` — connection & sample generation test

### Legacy PrepAI API Compatibility ✅

The active PrepAI client uses `/api/*` routes. All are wired to the new TypeScript backend:

| Endpoint | Features |
|----------|----------|
| `POST/GET /api/auth/*` | Auth (legacy JSON: `name`, `token`) |
| `POST/GET/DELETE /api/interviews` | Create, list, answer, delete interviews |
| `GET /api/analytics` | Performance dashboard data |
| `POST/GET/DELETE /api/resume` | Upload PDF/DOC, AI analysis, delete |

### Not Yet Implemented (Future Phases)

| Phase | Feature |
|-------|---------|
| 7 | Video mock interviews (WebRTC, MediaRecorder, speech-to-text) |
| 8 | Full analytics engine aggregation & heatmaps |
| 9 | Admin panel (companies, users, AI prompts) |
| 10 | Production deployment (Vercel + Render/Railway) |

---

## Tech Stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, React Router, Axios, Recharts, React Dropzone, Lucide |
| **Backend** | Node.js, Express 5, TypeScript, Mongoose, Socket.IO |
| **Database** | MongoDB Atlas (or local MongoDB) |
| **AI** | Google Gemini (`@google/genai`) |
| **Auth** | JWT, bcryptjs, refresh token rotation |
| **Optional** | Redis, BullMQ, Cloudinary, Nodemailer, Docker |

---

## Project Structure

```
AI interview/
├── client/                 # React frontend (PrepAI + InterviewAI)
│   └── src/
│       ├── pages/          # Dashboard, Interview, Resume, Analytics...
│       ├── components/
│       ├── api/
│       └── context/
├── server/                 # Express TypeScript API
│   └── src/
│       ├── config/         # env, database, logger, redis
│       ├── models/         # Mongoose schemas
│       ├── modules/        # auth, user, legacy (interviews, resume)
│       ├── services/       # ai (gemini), email, token
│       ├── middleware/
│       ├── routes/
│       └── scripts/        # seedCompanies, testGemini
├── docker-compose.yml      # Optional MongoDB + Redis
├── SETUP_NO_DOCKER.md      # Detailed setup without Docker
├── DOCUMENTATION.md        # Full technical documentation
└── README.md               # This file
```

---

## Quick Start (No Docker)

See **[SETUP_NO_DOCKER.md](./SETUP_NO_DOCKER.md)** for the full guide.

```powershell
# Backend
cd server
npm install
npm run seed:companies
npm run test:gemini
npm run dev

# Frontend (new terminal)
cd client
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| App | http://localhost:5173 |
| API health | http://localhost:5000/api/health |

---

## API Reference

### Health

`GET /api/health`

### PrepAI API (used by current UI)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register `{ name, email, password }` |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/interviews` | Create interview |
| GET | `/api/interviews` | List interviews |
| GET | `/api/interviews/:id` | Get interview |
| POST | `/api/interviews/:id/answer` | Submit answer |
| GET | `/api/analytics` | Dashboard stats |
| POST | `/api/resume` | Upload resume |
| GET | `/api/resume` | Resume + AI analysis |

### Enterprise API (`/api/v1`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Register with firstName/lastName |
| POST | `/api/v1/auth/login` | Login with refresh cookie |
| GET | `/api/v1/users/profile` | Full profile |

Full details: **[DOCUMENTATION.md](./DOCUMENTATION.md)**

---

## NPM Scripts

| Location | Script | Description |
|----------|--------|-------------|
| server | `npm run dev` | Dev server |
| server | `npm run seed:companies` | Seed 33 companies |
| server | `npm run test:gemini` | Test AI connection |
| client | `npm run dev` | Vite dev server |
| client | `npm run build` | Production build |

---

## Documentation Index

| File | Contents |
|------|----------|
| [README.md](./README.md) | Overview, progress, quick start |
| [DOCUMENTATION.md](./DOCUMENTATION.md) | Architecture, database, AI system, roadmap |
| [SETUP_NO_DOCKER.md](./SETUP_NO_DOCKER.md) | Step-by-step setup without Docker |
| [server/.env.example](./server/.env.example) | Environment variables |

---

## License

Proprietary — All rights reserved.
"# prepai-interview-intelligence" 
