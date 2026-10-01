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
| algorithmId | String | e.g. `classic-binary-search` (its topic comes from the curriculum) |
| answers[] | `{ questionId, selectedIndex (null = skipped), correctIndex, isCorrect }` | which questions were asked and how they were answered |
| totalQuestions / correctCount / incorrectCount | Number | |
| score | Number | percentage 0–100 |
| createdAt | Date | submission time (performance over time) |

Indexes: `{ user, algorithmId, createdAt: -1 }`, `{ user, createdAt: -1 }`.

"Mastered" is derived, not stored: best score ≥ 80% for that algorithm.

## ✅ userprogresses — `server/src/models/UserProgress.js`

One document per user, synced from the browser (`src/features/progress/cloudSync.js`).

| Field | Notes |
|---|---|
| starred[] | bookmarked topic or algorithm ids |
| quizScore, completedQuizzes[] | **legacy** points from the removed "Concept Arena" quiz; kept so existing data is not lost |

## ✅ submissions — `server/src/models/Submission.js`

Practice submissions (`programId`, `problemId`, `status`, `submittedAt`) used for streaks and
the activity heatmap. No frontend uses it yet.

## Quiz question banks (files today)

`server/src/content/quizzes/<algorithm-id>.js`:

```js
{ algorithmId, title, questionsPerAttempt,
  questions: [{ id, prompt, options: [String], answer: Number, explanation }] }
```

Kept as files for now: easy to review in pull requests and no seeding needed. If content
editing moves to an admin UI later, create a `quizzes` collection with the same shape and
change only `quizService.getBank()` / `listQuizzes()`.

## Planned

**topics / algorithms** — move `curriculum.js` into the DB only if content must change
without a deploy: `topics { _id: "sorting", name, description, category, order }` and
`algorithms { _id: "merge-sort", topicId, name, difficulty, description, order }`.
Visualizer availability stays in code (it is code).

**practiceproblems** — today `src/features/practice/practiceProblems.js`. As a collection:
`{ _id: "lc-704", algorithmId, title, platform, url, difficulty }`, index `{ algorithmId: 1 }`.
`Submission.problemId` should then reference these ids.
