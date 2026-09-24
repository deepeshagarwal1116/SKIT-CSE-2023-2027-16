# AI Chat API Contract — `/api/chat`

> Week 1 deliverable: contract between the frontend (AIChatbot widget) and the backend AI chat endpoint. The backend implementation (moving the Gemini logic server-side) is Week 2 work — this doc only defines the interface.

## Overview

- **Purpose:** Lets the floating AI chatbot widget send the user's question, along with the algorithm/step the user is currently viewing, to the backend. The backend builds the Gemini prompt (system prompt + context) server-side and returns a plain-text answer. Moving this to the backend keeps the Gemini API key off the client.
- **Method & Path:** `POST /api/chat`
- **Auth required?:** No — the chatbot is usable whether or not the user is logged in. If a valid JWT is attached (user is logged in), the backend may optionally save the conversation to that user's account for the Progress/Accounts feature planned in Phase 2. Anonymous requests are still served normally.

## Request

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | The user's question, as typed in the chat box. |
| `algorithmTitle` | string | no | Title of the algorithm currently being visualized (e.g. `"Bubble Sort"`). Omitted on pages with no active visualizer (e.g. the homepage). |
| `currentStep` | number | no | Index of the step currently shown in the visualizer (0-based). |
| `totalSteps` | number | no | Total number of steps in the current visualization, for context like "you're near the end." |
| `arrayState` | array | no | The data array/structure as it currently appears on screen (e.g. `[5, 3, 8, 1]`), so the AI can reference actual values (e.g. "why did 3 and 8 swap"). |
| `chatHistory` | array | no | Last few turns of the conversation, as `[{ role: "user" \| "assistant", content: string }]`, so follow-up questions keep context. Frontend should cap this (e.g. last 6 messages) before sending. |

**Example request body:**

```json
{
  "message": "why did 3 and 8 swap just now?",
  "algorithmTitle": "Bubble Sort",
  "currentStep": 4,
  "totalSteps": 12,
  "arrayState": [5, 3, 8, 1],
  "chatHistory": [
    { "role": "user", "content": "what is this algorithm doing?" },
    { "role": "assistant", "content": "This is Bubble Sort — it repeatedly compares adjacent elements and swaps them if they're in the wrong order." }
  ]
}
```

## Response

| Field | Type | Description |
|---|---|---|
| `reply` | string | The AI's answer, plain text (no LaTeX/markdown math — matches the existing formatting rule from the chatbot's system prompt). |
| `success` | boolean | `true` for a normal answer. |

**Example success response:**

```json
{
  "success": true,
  "reply": "3 and 8 swapped because Bubble Sort compares each pair of adjacent elements and swaps them when the left one is bigger. Since 3 came right before 8 in this pass, and 3 < 8, no swap should happen here — check the step index, this looks like a comparison, not a swap, on this particular pair."
}
```

**Example error response:**

```json
{
  "success": false,
  "error": "Something went wrong while generating a response. Please try again."
}
```

## Error cases

| Scenario | Status Code | Response |
|---|---|---|
| Empty/missing `message` | 400 | `{ "success": false, "error": "Please enter a question." }` |
| `message` too long (e.g. over 1000 chars) | 400 | `{ "success": false, "error": "Question is too long. Please shorten it." }` |
| Gemini API failure / timeout | 502 | `{ "success": false, "error": "Something went wrong while generating a response. Please try again." }` |
| Gemini free-tier rate limit exceeded | 429 | `{ "success": false, "error": "Too many requests right now. Please wait a moment and try again." }` |
| Unexpected server error | 500 | `{ "success": false, "error": "Something went wrong. Please try again." }` |

## Notes / Open questions

- Chat history is not persisted on the backend yet — it's only kept in frontend memory per session and re-sent with each request. Saving it per logged-in user is planned for Phase 2 (Accounts & authentication).
- Rate limiting / response caching for repeated identical questions is planned as Week 3 work (`express-rate-limit` is already a backend dependency).
- The backend should reuse the same system-prompt rules from the current frontend `geminiClient.js` (no LaTeX, plain `O(n^2)` notation, keep answers within the token budget) when this logic moves server-side in Week 2.
