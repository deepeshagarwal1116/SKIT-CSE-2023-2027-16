# DSAvisualiser

DSAvisualiser is an academic project for building an interactive platform that helps students learn data structures and algorithms through visual, step-by-step explanations.

The planned platform will combine algorithm visualisation with complexity analysis, performance metrics, audio explanations, an AI-powered DSA tutor, quizzes, and learning-progress tracking.

## Project Goals

- Visualise data structures and algorithms interactively.
- Show algorithm execution step by step.
- Explain operations in clear, accessible language.
- Display time and space complexity, including best, average, and worst cases.
- Track comparisons, swaps, iterations, and other runtime operations.
- Support algorithm comparison using the same input.
- Provide quizzes, practice activities, and learning-progress tracking.

## Planned Features

### Algorithm Visualisation

Planned algorithms include :

- Bubble sort, selection sort, insertion sort, merge sort, and quick sort
- Linear search and binary search
- Graph traversal
- Tree traversal
- Other commonly used data structures and algorithms

### Step-by-Step Execution

Users will be able to play, pause, reset, and step through an algorithm while controlling the execution speed and viewing the current operation.

### Complexity and Performance Analysis

Each algorithm will include time and space complexity details. During execution, the platform is intended to track comparisons, swaps, iterations, operations, and execution time where applicable.

### Audio Explanations and AI Tutor

Optional spoken explanations will describe algorithm operations. An AI tutor is planned to answer questions using the current algorithm, input, execution step, operation, and complexity information as context.

### Quizzes and Learning Progress

The platform will provide DSA quizzes and practice questions, with progress tracking for studied algorithms, completed topics, quiz performance, and achievements.

## Planned Architecture

The system is expected to use a layered architecture:

```text
Frontend (React + TypeScript)
        |
     REST API
        |
Backend (Node.js)
       / \\
      /   \\
Database  AI service
```

The architecture may evolve as development progresses. The current design notes are available in [System Architecture](docs/architecture/system-architecture.md) and [Database Design](docs/architecture/database-design.md).

## Technology Stack

- **Frontend:** React 19 (JavaScript), Vite, Tailwind CSS 4, react-router, lucide-react
- **Backend:** Node.js 20+, Express 5, zod validation, JWT auth
- **Database:** MongoDB Atlas via Mongoose
- **Tools:** Git, GitHub, VS Code, Postman

## Running Locally

```bash
npm install
npm --prefix server install
cp server/.env.example server/.env   # then fill in MONGODB_URI and JWT_SECRET
npm run dev:all                      # web on :5173, API on :5000
```

`dev:all` waits for the API to connect to MongoDB before starting the web app, so login requests are not sent while the API is still starting. Startup time depends on the database connection; check the API output if it does not become ready.

Optional, for narration in Indian languages: see [translator/README.md](translator/README.md).

Checks: `npm run lint`, `npm test` (frontend), `npm --prefix server test` (API), `npm run build`.

## Repository Structure

```text
.
├── src/                    React app (see docs/architecture/system-architecture.md)
│   ├── app/                providers, routes, layout
│   ├── shared/             API client, generic components, theme, hooks
│   └── features/           auth, dashboard, topics, visualizer, quiz, progress, practice, search
├── server/                 Express API
│   └── src/                routes, models, services, content/quizzes, middleware
├── translator/             optional Python service: IndicTrans2 translation for narration
├── docs/                   architecture, requirements, forms
├── weekly_reports/         generated Form-3 PDFs
└── generate_report.py      weekly report generator
```

## Where to Add Things

**What's left to build:** run `npm run status` and open [docs/ALGORITHM_STATUS.md](docs/ALGORITHM_STATUS.md). It lists all 94 algorithms by topic with the drawing kit to use and whether the visualizer, quiz and practice questions exist yet.

| I want to add… | Do this |
|---|---|
| A new topic or algorithm | Add it to `src/features/topics/curriculum.js` (permanent kebab-case `id`, unique across topics and algorithms). Topic icon/colour: `TOPIC_LOOK` in `topics.js`. |
| A visualizer | Follow [docs/visualizer-guide.md](docs/visualizer-guide.md): pick the drawing kit (array boxes, bars, linked list, tree, graph, table), copy its example folder in `src/features/visualizer/algorithms/`, write the steps and sentences, and add one `lazy(...)` line to `registry.js`. |
| Topic exam questions (Quiz tab of a topic) | `server/src/content/exams/<topic-id>.js`: a fixed set of 30 questions with `durationMinutes: 30`. Every topic already has a file; `binary-search.js` is the complete example. |
| An algorithm quiz (5 of ~15) | Copy `server/src/content/quizzes/classic-binary-search.js` to `<algorithm-id>.js` and list it in `content/quizzes/index.js`. |
| Quiz / exam rules | Never reuse or renumber a question id. `npm --prefix server test` validates every exam and quiz bank against the curriculum. |
| Progress / analytics | Mastery and history: `server/src/routes/analytics.js` (quiz + exam attempts). Streak and calendar: `GET /api/practice/stats` (solved questions only). Rules (mastery, badges): `src/features/progress/mastery.js`. UI: `src/features/progress/components/`. |
| Practice questions (LeetCode / GfG) | `server/src/content/practice/<topic-id>.js`: define each question once in `problems`, then list its id under `important` and/or an algorithm's section. A question can appear in several places; ticking it as solved ticks it everywhere. |
| Narration for a visualizer | Write each step's sentences in a `SAY` table (English + Hinglish `text`/`speech`, see `classic-binary-search/binarySearchSteps.js`), call `useNarration(visualizer)`, `await narration.prepare(steps)` before `load`, and pass `NarrationControls` to `VisualizerLayout`. Other Indian languages are machine-translated from the English. |
| The AI tutor chat | Server: `server/src/routes/chat.js` and `services/chatService.js` (prompt rules live in `INSTRUCTIONS`). Needs a free Gemini key in `server/.env` (`GEMINI_API_KEY`, from aistudio.google.com/apikey). UI: `src/features/chat/ChatWidget.jsx`; the visualizer step it sees is published by `VisualizerLayout`. |
| A new API area | Model in `server/src/models/`, router in `server/src/routes/`, mount it in `server/src/app.js`, client in `src/features/<feature>/api.js`. |

## Weekly Progress Reports

`generate_report.py` creates Form-3 progress reports from Git history. To generate a weekly report locally:

```bash
python generate_report.py weekly
```

The GitHub Actions workflow in `.github/workflows/auto_weekly_report.yml` runs the weekly report process on Thursdays and archives generated PDFs in `weekly_reports/`.

The report generator requires Python and these packages:

```bash
pip install reportlab matplotlib
```

## Development Status

**Current phase:** Platform foundation (auth, dashboard, topic → algorithm pages, Binary Search visualizer, quiz engine, LeetCode-style progress)

Completed or in progress:

- Initial repository structure
- Project objectives and feature planning
- Requirements analysis
- System architecture planning
- Database design
- UI planning
- Technology setup

Planned next steps include implementing the visualisation engine, algorithms, complexity analysis, performance metrics, audio explanations, AI tutoring, quizzes, testing, and deployment.

## Documentation

- [Project Proposal](docs/requirements/project-proposal.md)
- [Requirements](docs/requirements/requirements.md)
- [System Architecture](docs/architecture/system-architecture.md)
- [Database Design](docs/architecture/database-design.md)
- [Weekly Progress](docs/weekly-progress/week-01.md)

## Development Approach

For each major feature, the project will follow this cycle:

```text
Plan -> Assign -> Implement -> Test -> Review -> Document -> Integrate
```

## Team

Team responsibilities will be assigned and documented as development progresses.

## License

This project is being developed as an academic final-year Computer Science project.
