# Budget Tracker

A full-stack personal budget tracker for recording income and expenses, reviewing financial totals, and searching or filtering transaction history.

The original take-home exercise is available in [docs/assignment-brief.pdf](docs/assignment-brief.pdf).

## Core Features

- View all transactions in a table or card list.
- Add a transaction with client-side validation.
- Update and delete existing transactions.
- See total income, total expenses, and current balance at a glance.
- Filter transactions by income or expense type and category.
- Search transaction descriptions.
- Persist transaction data between local sessions.

## Tech Stack

- **Frontend:** React 19, TypeScript, and Vite
- **Backend:** Node.js, TypeScript, Express, and Zod
- **Persistence:** Local JSON file
- **Testing:** Vitest, Testing Library, and Supertest

## Prerequisites

- Node.js 20.19 or newer
- npm 10 or newer

## Project Structure

The application uses a small npm-workspace monorepo:

```text
budget-tracker/
├── client/                 # React frontend
├── server/                 # Express REST API and JSON data store
├── docs/
│   └── assignment-brief.pdf
├── README.md
├── package.json            # Shared development commands
└── WRITEUP.md              # Added with the final enhancement
```

## Getting Started

Install all client, server, and root dependencies from the repository root:

```bash
npm install
```

Start the API and frontend together:

```bash
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` requests to the Express server at <http://localhost:3001>.

The JSON data file is created automatically at `server/data/transactions.json` after the first transaction is saved. It is intentionally ignored by Git so each local checkout starts empty.

## Environment Variables

No environment variables are required. The API uses port `3001` by default and accepts a `PORT` environment variable when another port is needed.

## Available Commands

Run these from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the client and server in watch mode |
| `npm run build` | Build both production applications |
| `npm run typecheck` | Type-check both workspaces |
| `npm test` | Run the server and client test suites |

## Transaction Model

Each transaction must include at least:

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` or UUID | Generated automatically |
| `date` | date | Date the transaction occurred |
| `description` | `string` | For example, `Groceries` or `Paycheck` |
| `amount` | `number` | Positive value |
| `type` | `income \| expense` | Transaction classification |
| `category` | `string` | For example, `Food`, `Utilities`, or `Salary` |

Additional fields are welcome when they support the chosen enhancement and are documented.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/transactions` | List transactions; optionally filter by `type`, `category`, or description `search` |
| `POST` | `/api/transactions` | Create a transaction |
| `PUT` | `/api/transactions/:id` | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |
| `GET` | `/api/summary` | Return total income, total expenses, and net balance |

Query values are optional and may be combined. Category matching is case-insensitive and exact; description search is case-insensitive and partial. Invalid transaction data returns a `400` response with field-level issues, and missing resources return `404`.

## Frontend

The single-page application provides:

- A transaction list with delete controls
- A form covering every required transaction field
- Basic client-side validation
- A summary panel for income, expenses, and balance
- Type and category filters
- Description search
- Semantic HTML, associated form labels, visible focus states, and keyboard-friendly controls

The interface uses semantic sections and tables, associated form labels, visible focus states, named action controls, status messages, and responsive layouts.

## Product Enhancement

Choose and document one improvement that provides genuine user value. Possibilities from the assignment include:

- Automatic category suggestions
- Spending insights or charts
- Recurring transactions
- CSV import
- Inline transaction editing

### Implemented: automatic category suggestions

The transaction form now suggests a category as a description is entered. Suggestions use a small, transparent set of type-specific keywords (for example, “groceries” suggests `Food`, while an income “paycheck” suggests `Salary`). A suggestion is never locked in: users can replace or clear it, and subsequent description changes preserve their manual choice. Existing categories remain available through the category field's browser suggestions.

## Submission Checklist

- [x] The app starts locally from the documented commands.
- [x] All required API endpoints work.
- [x] Transactions can be created, viewed, updated, and deleted.
- [x] Summary totals are correct.
- [x] Filters and search work.
- [x] One meaningful enhancement is complete and documented.
- [x] TypeScript types are meaningful and avoid unnecessary `any` usage.
- [x] Accessibility basics are covered.
- [x] No environment variables are required.
- [ ] `WRITEUP.md` contains a concise 400–600 word discussion of decisions, AI usage, the enhancement, and next steps.

## Constraints

- No deployment or authentication is required.
- The app may assume a single user.
- Keep the implementation intentionally small and understandable.
- External libraries are welcome when their value is clear.
