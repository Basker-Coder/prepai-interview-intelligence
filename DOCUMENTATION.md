# PrepAI — Technical Documentation

Complete reference for everything implemented in the AI Interview Intelligence Platform.

---

## 1. Product Overview

**PrepAI** (also branded InterviewAI in parts of the codebase) is a full-stack web application that helps IT candidates prepare for technical interviews through:

- AI-generated mock interview questions
- Automated answer scoring and feedback
- Resume upload with ATS-style analysis
- Performance analytics over time
- Company hiring pattern data (seeded database)

---

## 2. Implementation Timeline

### Session 1 — Foundation (Phases 1–3)

| Deliverable | Status |
|-------------|--------|
| Express 5 + TypeScript server architecture | ✅ |
| 12 MongoDB schemas | ✅ |
| JWT auth with refresh tokens | ✅ |
| RBAC (candidate, recruiter, admin) | ✅ |
| React frontend with dark UI | ✅ |
| Docker compose (optional) | ✅ |

### Session 2 — Fixes & Compatibility

| Deliverable | Status |
|-------------|--------|
| Express 5 `req.query` read-only fix | ✅ |
| Legacy `/api/auth` routes for PrepAI client | ✅ |
| Legacy `/api/interviews`, `/api/analytics`, `/api/resume` | ✅ |
| No-Docker setup guide | ✅ |

### Session 3 — AI Integration

| Deliverable | Status |
|-------------|--------|
| MongoDB Atlas configuration | ✅ |
| Google Gemini (`@google/genai`) | ✅ |
| AI question generation | ✅ |
| AI answer evaluation | ✅ |
| AI resume analysis + PDF parsing | ✅ |
| `npm run test:gemini` script | ✅ |

---

## 3. Architecture

```
┌─────────────────┐     HTTP/REST      ┌──────────────────────────────┐
│  React Client   │ ◄────────────────► │  Express 5 API (TypeScript)   │
│  (Vite :5173)  │     /api/*         │  (:5000)                      │
└─────────────────┘                    │  ┌──────────┐  ┌───────────┐ │
                                       │  │ Legacy   │  │ v1 API    │ │
                                       │  │ PrepAI   │  │ Auth/User │ │
                                       │  └────┬─────┘  └───────────┘ │
                                       └───────┼──────────────────────┘
                                               │
                    ┌──────────────────────────┼──────────────────────────┐
                    ▼                          ▼                          ▼
            ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
            │ MongoDB Atlas │          │ Google Gemini │          │ File uploads  │
            │  (Mongoose)   │          │  @google/genai│          │  /uploads     │
            └───────────────┘          └───────────────┘          └───────────────┘
```

### Layered Backend Design

| Layer | Responsibility |
|-------|------------------|
| **Routes** | HTTP endpoints, middleware chain |
| **Controllers** | Request/response handling |
| **Services** | Business logic, AI calls |
| **Models** | Mongoose schemas & persistence |
| **Middleware** | Auth, validation, sanitize, rate limit, errors |

---

## 4. Database Collections

| Collection | Model | Purpose |
|------------|-------|---------|
| `users` | User | Accounts, profile, resume metadata |
| `interviews` | PrepInterview | PrepAI mock interview sessions |
| `companies` | Company | Company hiring profiles |
| `jobroles` | JobRole | Role definitions |
| `interviewsessions` | InterviewSession | Enterprise interview sessions (future) |
| `questions` | Question | Enterprise Q&A (future) |
| `answers` | Answer | Enterprise answers (future) |
| `aireports` | AIReport | Detailed AI reports (future) |
| `resumeanalyses` | ResumeAnalysis | Enterprise resume records (future) |
| `analytics` | Analytics | Aggregated metrics (future) |
| `refreshtokens` | RefreshToken | JWT refresh rotation |
| `activitylogs` | ActivityLog | Audit trail |
| `notifications` | Notification | User notifications (future) |
| `adminsettings` | AdminSettings | Platform config (future) |

---

## 5. AI System (Gemini)

### Files

```
server/src/services/ai/
├── gemini.client.ts    # SDK singleton
├── gemini.service.ts   # generateContent, JSON parsing
├── prompts.ts          # Prompt templates
└── document.parser.ts  # PDF → text
```

### Capabilities

1. **Interview questions** — JSON array of questions by role/difficulty; uses resume text if available
2. **Answer evaluation** — Score 1–10, feedback, strengths, improvements
3. **Resume analysis** — ATS score, skills, gaps, suggestions, interview topics

### Fallback Behavior

- If Gemini fails → static question bank (`constants/questionBank.ts`)
- If Gemini fails on scoring → heuristic word-count scoring
- Model chain: `GEMINI_MODEL` → `gemini-2.5-flash` → `gemini-2.0-flash`

---

## 6. Frontend Applications

### PrepAI (Active — `App.jsx`)

Used by default via `main.tsx` resolving to `App.jsx`:

- Dashboard with stats
- New Interview → Mock Interview flow
- History, Analytics, Resume pages
- Auth via `AuthContext` + `/api/auth`

### InterviewAI (Alternate — `App.tsx`)

TypeScript foundation for future migration:

- Landing, Register, Login with Zod validation
- Zustand auth store + token refresh
- Dashboard shell with sidebar
- Routes at `/api/v1`

---

## 7. Known Issues & Fixes Applied

| Issue | Fix |
|-------|-----|
| `Cannot set property query` on register | Replaced `express-mongo-sanitize` global middleware with body-only sanitizer |
| 404 on `/api/interviews` | Added legacy route modules |
| Password min 6 vs 8 | Legacy register splits name; User schema requires 8 chars |
| `README.md` was a folder | Use root `README.md` file (this doc set) |

---

## 8. Roadmap

| Phase | Scope | Status |
|-------|-------|--------|
| 1 | Backend architecture | ✅ Done |
| 2 | Authentication | ✅ Done |
| 3 | Frontend foundation | ✅ Done |
| 4 | Analytics dashboard | 🔶 Partial |
| 5 | Company engine UI | 🔶 Seed only |
| 6 | AI orchestration | ✅ Done |
| 7 | Video interviews | ⬜ Planned |
| 8 | Analytics engine | ⬜ Planned |
| 9 | Admin panel | ⬜ Planned |
| 10 | Production deploy | ⬜ Planned |

---

## 9. Related Documents

- [README.md](./README.md) — Main project readme & quick start
- [SETUP_NO_DOCKER.md](./SETUP_NO_DOCKER.md) — Run without Docker
- [server/.env.example](./server/.env.example) — Environment template

---

## 10. GitHub Repository Setup

When creating the repository on GitHub:

**Name:** `prepai-interview-intelligence`

**Description:**
```
AI-powered mock interview platform with Gemini evaluation, resume intelligence, and analytics. React + Express + MongoDB Atlas.
```

**Topics (tags):**
`ai`, `interview-prep`, `gemini`, `react`, `nodejs`, `mongodb`, `typescript`, `saas`, `fullstack`

**`.gitignore` should include:**
```
node_modules/
dist/
.env
uploads/
logs/
*.log
.DS_Store
```
