# System Architecture

React (Vite + Tailwind) frontend and an Express + MongoDB (Mongoose) API. In development
Vite proxies `/api` to the API on port 5000, so the browser sees one origin.

```
Browser (React SPA, react-router)
   │  fetch /api/*  (JWT in Authorization header)
   ▼
Express API  ──►  MongoDB Atlas (users, quiz attempts, progress, submissions)
```

## User flow

Signup / Login → Dashboard → choose a topic → **Visualize** → **Quiz** → **Practice** (LeetCode / GfG)
→ **Progress** (built from quiz results).

## Frontend: `src/`

Code is grouped by feature. A feature owns its pages, components, API calls and data.
Features may import from `shared/` and from another feature's public pieces, but avoid
reaching into another feature's internals.

```
src/
├── main.jsx                 entry point
├── index.css                Tailwind + light-mode overrides + shared animations
├── app/                     wiring only: providers, routes, page layout
│   ├── App.jsx              Theme → Auth → Router → AuthGate
│   ├── AppRoutes.jsx        "/", "/topics/:topicId?tab=…", "/progress"
│   └── AppLayout.jsx        top bar, background, footer
├── shared/                  used by every feature, knows nothing about DSA
│   ├── api/client.js        fetch wrapper (token, errors, VITE_API_URL)
│   ├── components/          Footer, ThemeToggle, Status (Loading / ErrorMessage / EmptyState)
│   ├── context/ThemeContext.jsx
│   └── hooks/useApi.js      load data on mount: { data, error, loading, reload }
└── features/
    ├── auth/                login, signup, forgot/reset password, AuthContext, logout chip
    ├── dashboard/           DashboardPage: composes the sections below
    ├── topics/              topics.js (topic registry), TopicPage (tabs), TopicCard
    ├── visualizer/          engine/ (useVisualizer), components/ (layout, controls, code panel, pointer),
    │                        algorithms/<topic-id>/, registry.js (topic → visualizer)
    ├── quiz/                api.js, QuizPanel (start → answer → graded results)
    ├── progress/            ProgressPage, ProgressSnapshot, bookmarks (stars), cloudSync
    ├── practice/            practiceProblems.js (links per topic), PracticeList
    └── search/              catalog.js (problem index), searchUtils, TopicSearch
```

### Topic ids are the contract

`src/features/topics/topics.js` defines every topic and its `id` (e.g. `binary-search`).
The same id keys visualizers (`visualizer/registry.js`), practice problems
(`practice/practiceProblems.js`), server quiz banks (`server/src/content/quizzes/`) and
the `topicId` stored on quiz attempts. Never rename an id after release.

## Backend: `server/src/`

```
server/src/
├── index.js / app.js        start-up, middleware, route mounting
├── config.js / db.js        env validation, Mongo connection
├── middleware/              requireAuth (JWT), requireRole, error handler
├── models/                  User, UserProgress, QuizAttempt, Submission
├── routes/                  one router per area (see table)
├── services/quizService.js  pure quiz logic: pick questions, grade answers (unit-tested)
├── content/quizzes/         question banks, one file per topic
└── utils/                   HttpError + zod parse helper, mailer
```

| Route | Purpose | Owner area |
|---|---|---|
| `POST /api/auth/signup`, `/login`, `/forgot`, `/reset`, `GET /me` | accounts | Auth |
| `GET/PUT /api/profile` | name / profile | User |
| `GET/PUT /api/progress` | bookmarks (+ legacy quiz points) synced from the browser | Progress |
| `GET /api/quizzes` | quizzes that exist | Quiz |
| `GET /api/quizzes/:topicId` | start: a rotated set of questions, answers hidden | Quiz |
| `POST /api/quizzes/:topicId/attempts` | grade + store an attempt | Quiz |
| `GET /api/quizzes/:topicId/attempts` | recent attempts for a topic | Quiz |
| `GET /api/analytics/quizzes` | totals, per-topic and over-time quiz performance | Progress/Analytics |
| `GET/POST /api/submissions`, `GET /stats` | practice submissions, streak, heatmap (no UI yet) | Practice |
| `GET /api/health` | liveness + DB status | — |

### Quiz design

* Banks live on the server so answers never reach the browser before submission, and
  scores cannot be edited client-side.
* Each bank has ~15 questions and a `questionsPerAttempt` (default 5).
* `selectQuestions` prefers questions the user has been asked least (counted from their
  previous attempts), with random tie-breaks, so repeated attempts rotate through the bank.
* Each attempt is stored as a `QuizAttempt`; progress is computed from those documents.

## Suggested team split

| Developer | Area | Main folders |
|---|---|---|
| 1 | Visualization | `src/features/visualizer/` |
| 2 | Quiz | `src/features/quiz/`, `server/src/content/quizzes/`, `server/src/services/quizService.js`, `routes/quizzes.js` |
| 3 | Progress / Analytics | `src/features/progress/`, `server/src/routes/analytics.js` |
| 4 | Backend / API / Data | `server/src/models/`, routes, `topics.js`, `practiceProblems.js`, docs |

## Deployment notes

* Frontend uses client-side routing; the static host must serve `index.html` for unknown
  paths (Vercel/Netlify "SPA rewrite") so `/topics/...` works on refresh.
* Set `VITE_API_URL` for the frontend and the variables in `server/.env.example` for the API.
