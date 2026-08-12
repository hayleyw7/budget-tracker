# Senior Software Engineer

Take-Home Exercise

| Time Estimate | Stack | Submission |
| --- | --- | --- |
| 2 to 4 hours | Node.js + TypeScript / React + TypeScript | GitHub repo link (public or private with access) |

## The Brief

Build a lightweight Personal Budget Tracker, a full-stack web app that lets a user log income and expenses, view a summary of their finances, and filter and search their transaction history.

This is intentionally scoped to be achievable in the time window, but there is room to make thoughtful decisions and show your craft. We care about how you build it as much as what you build.

We expect you to use AI coding assistants (Copilot, Cursor, Claude, etc.) throughout. That is not just allowed, it is part of what we want to see you do well.

## Data Model

Each transaction should have at minimum:

| Field | Type | Notes |
| --- | --- | --- |
| id | string / uuid | Auto-generated |
| date | date | When the transaction occurred |
| description | string | e.g. Groceries, Paycheck |
| amount | number | Positive value |
| type | income or expense | |
| category | string | e.g. Food, Utilities, Salary |

*You may extend this model. Just document any additions.*

## Backend (Node.js + TypeScript)

Build a REST API with the following endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/transactions | List all transactions. Support optional query params: type, category, search (matches description). |
| POST | /api/transactions | Create a new transaction |
| PUT | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete a transaction |
| GET | /api/summary | Return total income, total expenses, and net balance |

Persistence: Use an in-memory store or a simple JSON file. You do not need a database, but if you choose to use one (e.g. SQLite), that is fine. Just document it.

## Frontend (React + TypeScript)

Build a single-page app with:

- Transaction list: a table or card list of all transactions, with the ability to delete an entry
- Add transaction form: fields for all required data with basic client-side validation
- Summary bar or panel: shows total income, total expenses, and current balance at a glance
- Filter / search: filter by type (income/expense), category, or a text search on description

The UI does not need to be polished to pixel-perfection, but it should be usable and reasonably clean. Accessibility basics (labels, focus states, semantic HTML) matter to us.

## Your Enhancement

This is the part we are most interested in. Pick one meaningful feature or improvement to add beyond the core spec. It should be something you think genuinely makes the product better, not just a checkbox.

A few directions to consider (or bring your own):

- AI-powered categorization: when a user types a description, suggest a category automatically using an LLM API call
- Spending insights: a simple chart or summary that surfaces something interesting (e.g. top spending categories, month-over-month trend)
- Recurring transactions: let users mark a transaction as recurring and auto-generate future entries
- CSV import: allow users to paste or upload a bank export and parse it into transactions
- Edit inline: make the transaction list editable in-place rather than via a separate form

Whatever you pick, document it. See the submission requirements below.

## What We Are Looking For

| Area | What good looks like |
| --- | --- |
| Full-stack fluency | Clean API design, typed request/response contracts, a frontend that consumes them well |
| React fundamentals | Sensible component structure, state managed at the right level, no unnecessary re-renders |
| TypeScript | Types used meaningfully, not just 'any' everywhere or purely cosmetic |
| Code quality | Readable, consistent, minimal duplication. Code you would be comfortable reviewing with a teammate |
| AI tool use | Evidence you used AI effectively: not just for boilerplate, but for real leverage |
| Product thinking | Your enhancement choice and how you justify it |
| Communication | Your README and writeup. Clear, concise, direct |

## Submission Requirements

Your repo should include:

- README.md with setup and run instructions (see template below)
- WRITEUP.md covering: what you built and notable decisions; how you used AI tools (be specific, what worked, what did not, where you steered it); your enhancement, why you chose it, and the value it adds; what you would do next with more time

Please keep the writeup to roughly 400 to 600 words. We want signal, not volume.

## README Template

Your README should let us spin up the app cold. Use this as a starting point:

```text
# Budget Tracker

Prerequisites

Node.js v18+

npm / yarn / pnpm

Setup

Install dependencies

cd server && npm install

cd ../client && npm install

Run the app

Terminal 1 (backend): cd server && npm run dev

Terminal 2 (frontend): cd client && npm run dev

Open http://localhost:5173

Environment variables

List any required .env values here.

Include a .env.example file in the repo.

Notes

Anything else we should know before running it.
```

## Constraints and Notes

- No need to deploy. We will run it locally.
- No auth required. Single-user app is fine.
- Keep it simple. A monorepo with /client and /server directories is ideal.
- External libraries are fine. Use what makes sense; just do not let the dependency list do all the work.
- Do not over-engineer. We would rather see clean, considered code on a scoped problem than an ambitious half-finished system.

If something in the spec is ambiguous, make a reasonable call and note it in your writeup. That is part of what we are evaluating: how you handle ambiguity without needing your hand held. Good luck. We are looking forward to seeing what you build.
