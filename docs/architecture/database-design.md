# Database Design (MongoDB)

Implemented collections are marked ✅. Planned ones are described so they can be added
without restructuring. Topic and algorithm ids (e.g. `sorting`, `merge-sort`) are plain
strings defined in `src/features/topics/curriculum.js`.

## ✅ users — `server/src/models/User.js`

| Field | Type | Notes |
|---|---|---|
| name | String | required, ≤ 60 |
| email | String | unique, lowercase |
| passwordHash | String | bcrypt, never selected by default |
| role | `student` \| `teacher` \| `admin` | default `student` |
| tokenVersion | Number | bumped on password reset → signs out other devices |
| lastLoginAt | Date | |
| resetTokenHash / resetTokenExpires | String / Date | sha256 of emailed token, 30 min |
| createdAt / updatedAt | Date | timestamps |

## ✅ quizattempts — `server/src/models/QuizAttempt.js`

The source of truth for learning progress.

| Field | Type | Notes |
|---|---|---|
| user | ObjectId → users | |
| quizId | String | topic or algorithm id, e.g. `sorting` or `classic-binary-search` |
| answers[] | `{ questionId, selectedIndex (null = skipped), correctIndex, isCorrect }` | which questions were asked and how they were answered |
| totalQuestions / correctCount / incorrectCount | Number | |
| score | Number | percentage 0–100 |
| createdAt | Date | submission time (performance over time) |

Indexes: `{ user, quizId, createdAt: -1 }`, `{ user, createdAt: -1 }`.

"Mastered" is derived, not stored: best score ≥ 80% on that quiz.

## ✅ userprogresses — `server/src/models/UserProgress.js`

One document per user, synced from the browser (`src/features/progress/cloudSync.js`).

| Field | Notes |
|---|---|
| starred[] | bookmarked topic or algorithm ids |
| quizScore, completedQuizzes[] | **legacy** points from the removed "Concept Arena" quiz; kept so existing data is not lost |

## ✅ examattempts — `server/src/models/ExamAttempt.js`

One sitting of a topic exam.

| Field | Notes |
|---|---|
| user, topicId | |
| status | `in_progress` → `submitted`, or `expired` when time ran out without a submission |
| startedAt, expiresAt, finishedAt | the server enforces the deadline (+60 s grace) |
| paper[] | `{ questionId, optionOrder }`: the shuffled order shown, so the attempt can be resumed and reviewed exactly as seen |
| answers[] | `{ questionId, selectedOption (original index or null), correctOption, isCorrect }` |
| totalQuestions, correctCount, incorrectCount, score, timeTakenSeconds | |

## ✅ submissions — `server/src/models/Submission.js`

Submission log (`programId`, `problemId`, `status`, `submittedAt`). A practice "Solved" tick
is an `accepted` submission with `programId: "algovisualizer"`; unticking deletes it. The
learning streak and calendar are computed from these ticks (`GET /api/practice/stats`).

## Quiz banks, exams and practice questions (files today)

`server/src/content/quizzes/<topic-or-algorithm-id>.js`:

```js
{ quizId, title, questionsPerAttempt,
  questions: [{ id, prompt, options: [String], answer: Number, explanation }] }
```

Topic exams: `server/src/content/exams/<topic-id>.js` = `{ topicId, title, durationMinutes, questions }`
(same question shape). Practice: `server/src/content/practice/<topic-id>.js` =
`{ topicId, problems: { id: { title, platform, url, difficulty } }, important: [ids], sections: [{ algorithmId | title, problems: [ids] }] }`.

Kept as files for now: easy to review in pull requests and no seeding needed. If content
editing moves to an admin UI later, create a `quizzes` collection with the same shape and
change only `quizService.getBank()` / `listQuizzes()`.

## Planned

**topics / algorithms** — move `curriculum.js` into the DB only if content must change
without a deploy: `topics { _id: "sorting", name, description, category, order }` and
`algorithms { _id: "merge-sort", topicId, name, difficulty, description, order }`.
Visualizer availability stays in code (it is code).

**practiceproblems** — today `server/src/content/practice/`. As a collection:
`{ _id: "lc-704", title, platform, url, difficulty }` plus per-topic lists; `Submission.problemId`
already uses these ids.
