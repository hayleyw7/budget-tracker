# AI-Powered Category Suggestions

## Overview

The form suggests a category while the user enters a transaction description. A deterministic keyword matcher responds immediately, while a debounced request asks Groq for a more flexible classification. If AI is not configured or the provider fails, the local result remains usable. The transaction model and JSON persistence are unchanged.

## Files and Responsibilities

- `client/src/components/TransactionForm.tsx` owns local rules, debounce state, stale-request protection, manual overrides, and accessible feedback.
- `client/src/api.ts` calls this application's `/api/category-suggestion` endpoint; provider credentials never enter the browser.
- `server/src/category-suggester.ts` defines the injectable provider contract and the Groq implementation.
- `server/src/app.ts` exposes the validated endpoint and converts configuration/provider failures into safe responses.
- `server/src/index.ts` loads root environment files and creates the provider only when `GROQ_API_KEY` exists.
- `server/src/validation.ts` limits description, transaction type, and existing categories before provider code runs.
- `.env.example` documents names only and contains no secret.
- Client and server tests cover matching, interaction, API boundaries, failure behavior, and provider response parsing.

## Client Behavior

`suggestCategory(description, type)` searches ordered, type-specific keyword rules. For example, an expense containing “groceries” maps to `Food`, while an income containing “paycheck” maps to `Salary`. The form applies this result immediately so suggestion behavior does not depend on network access.

When a trimmed description has at least two characters, a `useEffect` waits 350 milliseconds and calls:

```ts
getCategorySuggestion(description.trim(), type, categories)
```

Typing again clears the pending timeout. Effect cleanup also marks the request as cancelled, so an older response cannot overwrite a newer description, type, or manual category. A successful response replaces the fallback and labels it “Suggested with AI.” A failed request is intentionally ignored because the local suggestion already provides the recovery path.

`categoryWasEdited` protects user intent. Changing or clearing Category sets this guard, stops future automatic replacements, and clears the suggestion label. A successful transaction save resets the guard for the next entry.

Status text distinguishes “Checking for an AI category,” “Suggested locally,” and “Suggested with AI.” The category input uses `aria-describedby` when a suggestion note is present, and status messages are announced without interrupting input.

## Server and Provider Boundary

The browser sends only the description, transaction type, and up to 100 existing category names:

```http
POST /api/category-suggestion
Content-Type: application/json

{"description":"Flight to Denver","type":"expense","categories":["Travel"]}
```

`categorySuggestionSchema` trims and validates the payload. The endpoint returns `503` when AI is not configured and `502` when the provider fails. Neither response exposes provider details or credentials.

`GroqCategorySuggester` makes the provider request from the server with the bearer key. It uses temperature zero, JSON Object Mode, and a short output limit. Its system instruction asks for one short category, prefers an existing category when appropriate, and tells the model to ignore instructions embedded in the transaction description. The implementation rejects HTTP failures, absent content, malformed JSON, empty categories, and categories longer than 60 characters.

## Configuration and Security

Copy `.env.example` to `.env.local` and set:

```dotenv
GROQ_API_KEY=your-key
GROQ_MODEL=llama-3.1-8b-instant
```

Both `.env.local` and `.env` are ignored by Git. `GROQ_MODEL` is optional. No key is stored in client code, included in the suggestion request, logged by the endpoint, or committed in the example file.

## Test Coverage

Client tests verify every local category rule, wrong-type and unknown descriptions, deterministic match order, immediate fallback behavior, debounced AI replacement, manual override preservation, reset behavior, and the exact backend request without a provider key.

Server tests verify endpoint validation, configured and missing providers, safe provider-failure responses, authorization headers, JSON-mode request structure, trimmed output, and rejection of HTTP errors or malformed provider output. Run all verification from the repository root:

```bash
npm test
npm run typecheck
npm run build
```

## Data Flow

1. The user changes Description or Type.
2. The local matcher immediately supplies a fallback when a rule matches.
3. After 350 milliseconds of inactivity, the client posts validated classification context to this app's server.
4. The server calls Groq only when configured and validates the response shape.
5. A current, valid AI response replaces the fallback; errors leave it unchanged.
6. A manual category edit cancels automatic ownership until the transaction saves successfully.
