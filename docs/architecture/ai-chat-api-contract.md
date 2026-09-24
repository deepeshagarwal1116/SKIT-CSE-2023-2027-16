# AI Chat API Contract — `/api/chat`

> Week 1 deliverable: define the contract between the frontend (AIChatbot widget) and the backend AI chat endpoint. Fill in each section below.

## Overview

- **Purpose:** (1-2 lines — what this endpoint does)
- **Method & Path:** `POST /api/chat`
- **Auth required?:** (yes/no — does the user need to be logged in to use the chatbot?)

## Request

Describe every field the frontend will send in the request body.

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | The user's question |
| `algorithmTitle` | string | | |
| `currentStep` | number | | |
| `totalSteps` | number | | |
| `arrayState` | array | | |
| `chatHistory` | array | | |

**Example request body:**

```json
{

}
```

## Response

Describe every field the backend will send back.

| Field | Type | Description |
|---|---|---|
| `reply` | string | |
| | | |

**Example success response:**

```json
{

}
```

**Example error response:**

```json
{

}
```

## Error cases

List what can go wrong and how the backend should respond (status code + body).

| Scenario | Status Code | Response |
|---|---|---|
| Empty/missing message | | |
| Gemini API failure | | |
| Rate limit exceeded | | |

## Notes / Open questions

- (anything undecided yet, e.g. should chat history be saved per-user, rate limiting strategy, etc.)
