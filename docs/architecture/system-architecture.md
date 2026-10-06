# System Architecture

React (Vite + Tailwind) frontend and an Express + MongoDB (Mongoose) API. In development
Vite proxies `/api` to the API on port 5000, so the browser sees one origin.

```
Browser (React SPA, react-router)
   │  fetch /api/*  (JWT in Authorization header)
   ▼
Express API  ──►  MongoDB Atlas (users, quiz attempts, progress, submissions)
   │  /api/translate (optional)
   ▼
translator/ (Python, IndicTrans2, 127.0.0.1:8001)  English → Indian languages
```

### Narration

Visualizer explanations can be read aloud (browser Web Speech API) in English or, through
the translator service, in Indian languages. Each step carries `narration`: a plain English
sentence written to be spoken, and `authored.hinglish` = { text (Roman, shown), speech
(Devanagari, read by a Hindi voice) } written by hand. `useNarration` translates the run's
English sentences in one batch for machine-translated languages,
speaks each step as it appears and holds autoplay until the sentence has finished, so voice
and animation stay in sync. Without the translator the app narrates in English.

## User flow

Signup / Login → Dashboard (topic cards) → Topic (Algorithms / Topic Quiz / Practice tabs)
→ Algorithm (**Visualize** / **Quiz** / **Practice**) → **Progress** (LeetCode-style profile built from quiz results).

For now every topic has a 1-question topic quiz and no algorithms, except Binary Search,
which keeps Classic Binary Search (visualizer + 15-question bank) as the reference example.
The team will decide each topic's algorithm list later.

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
    │                        TopicPage (Algorithms/Topic Quiz/Practice), AlgorithmPage (Visualize/Quiz/Practice)
    ├── visualizer/          engine/ (useVisualizer), components/ (layout, controls, code panel, pointer),
    │                        narration/ (speech + translation sync), kits/ (shared drawings:
    │                        ArrayBoxes, Bars, LinkedListView, TreeView, GraphView, GridTable),
    │                        algorithms/<algorithm-id>/ (one example per kit),
    │                        registry.js (algorithm → visualizer)
    ├── translation/         languages.js, api.js (client for /api/translate)
    ├── quiz/                api.js, QuizPanel (start → answer → graded results)
    ├── progress/            ProgressPage (profile, mastery ring, badges, heatmap, recent quizzes),
    │                        mastery.js (pure rules), bookmarks (stars), cloudSync
    ├── practice/            practiceProblems.js (links per topic), PracticeList
    └── search/              catalog.js (problem index), searchUtils, TopicSearch
```

### Topic and algorithm ids are the contract

`src/features/topics/curriculum.js` lists every topic and the algorithms inside it. Ids are
unique across both (e.g. topic `binary-search`, algorithm `classic-binary-search`).
Topic ids key the topic exams (`server/src/content/exams/`) and practice files
(`server/src/content/practice/`); algorithm ids key quiz banks (`server/src/content/quizzes/`)
and practice sections. Quiz attempts store `quizId`, exam attempts store `topicId`.
Visualizers (`visualizer/registry.js`) are per algorithm. Bookmarks may hold either kind of id. Never rename
an id after release. The server tests fail if a quiz bank names an unknown algorithm.

### Topic page

**Algorithms | Quiz | Questions.** Quiz is a timed topic exam (30 questions, 30 minutes,
question and option order shuffled per attempt, resumable after a refresh, auto-submitted
at 0:00, unlimited retakes, every attempt reviewable). Questions shows the topic's
Important list plus each algorithm's questions, each with a "Solved" checkbox. An algorithm
page has its own Visualize / Quiz (5 of ~15) / Questions.

### Progress rules

* **Mastered:** a topic when its best exam score is at least 80%, an algorithm when its best
  quiz score is (`MASTERY_SCORE` in `progress/mastery.js`).
* **Streak, calendar, active days:** solved practice questions only. Quizzes and exams never
  count towards the streak; they appear in the Quiz & Exam History instead.
* Opening a visualizer does not count as progress.

## Backend: `server/src/`

```
server/src/
├── index.js / app.js        start-up, middleware, route mounting
├── config.js / db.js        env validation, Mongo connection
├── middleware/              requireAuth (JWT), requireRole, error handler
├── models/                  User, UserProgress, QuizAttempt, ExamAttempt, Submission
├── routes/                  one router per area (see table)
├── services/                pure logic, unit-tested: quizService, examService, practiceService
├── content/quizzes/         algorithm quiz banks (~15 questions, 5 per attempt)
├── content/exams/           topic exams (30 questions, timed), one file per topic
├── content/practice/        practice questions per topic: Important list + sections
└── utils/                   HttpError + zod parse helper, mailer, activity (dates/streaks)
```

| Route | Purpose | Owner area |
|---|---|---|
| `POST /api/auth/signup`, `/login`, `/forgot`, `/reset`, `GET /me` | accounts | Auth |
| `GET/PUT /api/profile` | name / profile | User |
| `GET/PUT /api/progress` | bookmarks (+ legacy quiz points) synced from the browser | Progress |
| `GET /api/quizzes` | quizzes that exist | Quiz |
| `GET /api/quizzes/:quizId` | start: a rotated set of questions, answers hidden | Quiz |
| `POST /api/quizzes/:quizId/attempts` | grade + store an attempt | Quiz |
| `GET /api/quizzes/:quizId/attempts` | recent attempts for an algorithm quiz | Quiz |
| `GET /api/exams/:topicId`, `POST /:topicId/start` | exam info + history; start or resume a timed attempt (shuffled, answers hidden) | Quiz |
| `POST /api/exams/attempts/:id/submit`, `GET /api/exams/attempts/:id` | grade before the deadline (+60 s grace); review a finished attempt | Quiz |
| `GET /api/practice/:topicId`, `PUT /api/practice/problems/:id` | a topic's questions with solved flags; tick / untick | Practice |
| `GET /api/practice`, `GET /api/practice/stats` | totals; solved count, calendar and streak | Practice / Progress |
| `GET /api/translate/status`, `POST /api/translate` | English → Indian language text via the translator service (cached) | Visualization |
| `GET /api/analytics/quizzes` | quiz + exam totals, best scores (mastery), recent history | Progress/Analytics |
| `GET/POST /api/submissions`, `GET /stats` | generic submission log (practice ticks are stored here) | Practice |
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
