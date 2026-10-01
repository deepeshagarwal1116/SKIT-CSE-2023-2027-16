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

Signup / Login → Dashboard (topic cards) → Topic (e.g. Sorting) → Algorithm (e.g. Merge Sort)
→ **Visualize** → **Quiz** → **Practice** (LeetCode / GfG) → **Progress** (LeetCode-style profile built from quiz results).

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
│   ├── AppRoutes.jsx        "/", "/topics/:topicId", "/topics/:topicId/:algorithmId?tab=…", "/progress"
│   └── AppLayout.jsx        top bar, background, footer
├── shared/                  used by every feature, knows nothing about DSA
│   ├── api/client.js        fetch wrapper (token, errors, VITE_API_URL)
│   ├── components/          Footer, ThemeToggle, Status (Loading / ErrorMessage / EmptyState)
│   ├── context/ThemeContext.jsx
│   └── hooks/useApi.js      load data on mount: { data, error, loading, reload }
└── features/
    ├── auth/                login, signup, forgot/reset password, AuthContext, logout chip
    ├── dashboard/           DashboardPage: greeting, search, progress snapshot, topic cards
    ├── topics/              curriculum.js (topics → algorithms, plain data), topics.js (+ icons),
    │                        TopicPage (algorithm list), AlgorithmPage (Visualize/Quiz/Practice tabs)
    ├── visualizer/          engine/ (useVisualizer), components/ (layout, controls, code panel, pointer),
    │                        algorithms/<algorithm-id>/, registry.js (algorithm → visualizer)
    ├── quiz/                api.js, QuizPanel (start → answer → graded results)
    ├── progress/            ProgressPage (profile, mastery ring, badges, heatmap, recent quizzes),
    │                        mastery.js (pure rules), bookmarks (stars), cloudSync
    ├── practice/            practiceProblems.js (links per topic), PracticeList
    └── search/              catalog.js (problem index), searchUtils, TopicSearch
```

### Topic and algorithm ids are the contract

`src/features/topics/curriculum.js` lists every topic and the algorithms inside it. Ids are
unique across both (e.g. topic `binary-search`, algorithm `classic-binary-search`).
Algorithm ids key visualizers (`visualizer/registry.js`), practice problems
(`practice/practiceProblems.js`), server quiz banks (`server/src/content/quizzes/`) and the
`algorithmId` stored on quiz attempts. Bookmarks may hold either kind of id. Never rename
an id after release. The server tests fail if a quiz bank names an unknown algorithm.

### Progress rules

An algorithm is **mastered** when the learner's best quiz score is at least 80%
(`MASTERY_SCORE` in `progress/mastery.js`). The Progress page shows mastered/total split by
Easy/Medium/Hard, badges, a past-year quiz calendar with active days and streaks, and recent
quizzes. Opening a visualizer does not count as progress.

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
└── utils/                   HttpError + zod parse helper, mailer, activity (dates/streaks)
```

| Route | Purpose | Owner area |
|---|---|---|
| `POST /api/auth/signup`, `/login`, `/forgot`, `/reset`, `GET /me` | accounts | Auth |
| `GET/PUT /api/profile` | name / profile | User |
| `GET/PUT /api/progress` | bookmarks (+ legacy quiz points) synced from the browser | Progress |
| `GET /api/quizzes` | quizzes that exist | Quiz |
| `GET /api/quizzes/:algorithmId` | start: a rotated set of questions, answers hidden | Quiz |
| `POST /api/quizzes/:algorithmId/attempts` | grade + store an attempt | Quiz |
| `GET /api/quizzes/:algorithmId/attempts` | recent attempts for an algorithm | Quiz |
| `GET /api/analytics/quizzes` | totals, per-algorithm best scores, past-year calendar + streaks, recent attempts | Progress/Analytics |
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
| 4 | Backend / API / Data | `server/src/models/`, routes, `curriculum.js`, `practiceProblems.js`, docs |

## Deployment notes

* Frontend uses client-side routing; the static host must serve `index.html` for unknown
  paths (Vercel/Netlify "SPA rewrite") so `/topics/...` works on refresh.
* Set `VITE_API_URL` for the frontend and the variables in `server/.env.example` for the API.
