# Budget Tracker

A full-stack personal budget tracker for recording income and expenses, reviewing financial totals, and searching or filtering transaction history.

> This repository is currently organized as a project starter. Setup commands and implementation notes should be updated as the application is built.

The original take-home exercise is available in [docs/assignment-brief.pdf](docs/assignment-brief.pdf).

## Core Features

- View all transactions in a table or card list.
- Add a transaction with client-side validation.
- Update and delete existing transactions.
- See total income, total expenses, and current balance at a glance.
- Filter transactions by income or expense type and category.
- Search transaction descriptions.
- Include one meaningful product enhancement beyond the core requirements.

## Tech Stack

- **Frontend:** React and TypeScript
- **Backend:** Node.js and TypeScript
- **Persistence:** In-memory storage, a JSON file, or another documented choice

## Prerequisites

- Node.js 18 or newer
- npm, yarn, or pnpm

## Project Structure

The assignment recommends a small monorepo:

```text
budget-tracker/
├── client/                 # React frontend
├── server/                 # Node.js REST API
├── docs/
│   └── assignment-brief.pdf
├── README.md
└── WRITEUP.md              # Final 400–600 word project writeup
```

## Getting Started

The application has not been scaffolded yet. Once `client/` and `server/` are added, document the exact package manager and commands here. The expected workflow is:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

Run each application in a separate terminal:

```bash
# Terminal 1: backend
cd server
npm run dev

# Terminal 2: frontend
cd client
npm run dev
```

Then open <http://localhost:5173>.

## Environment Variables

No environment variables have been defined yet. If the implementation requires any, add a committed `.env.example` containing safe placeholder values and document each variable here. Never commit secrets.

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

## API Requirements

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/transactions` | List transactions; optionally filter by `type`, `category`, or description `search` |
| `POST` | `/api/transactions` | Create a transaction |
| `PUT` | `/api/transactions/:id` | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |
| `GET` | `/api/summary` | Return total income, total expenses, and net balance |

Request and response contracts should be typed and shared where practical. The API should also validate incoming data and return clear error responses.

## Frontend Requirements

The single-page application should provide:

- A transaction list with delete controls
- A form covering every required transaction field
- Basic client-side validation
- A summary panel for income, expenses, and balance
- Type and category filters
- Description search
- Semantic HTML, associated form labels, visible focus states, and keyboard-friendly controls

The interface should be clean and usable but does not need pixel-perfect styling.

## Product Enhancement

Choose and document one improvement that provides genuine user value. Possibilities from the assignment include:

- Automatic category suggestions
- Spending insights or charts
- Recurring transactions
- CSV import
- Inline transaction editing

The final decision, rationale, and implementation details belong in `WRITEUP.md`.

## Submission Checklist

- [ ] The app starts locally from the documented commands.
- [ ] All required API endpoints work.
- [ ] Transactions can be created, viewed, updated, and deleted.
- [ ] Summary totals are correct.
- [ ] Filters and search work.
- [ ] One meaningful enhancement is complete and documented.
- [ ] TypeScript types are meaningful and avoid unnecessary `any` usage.
- [ ] Accessibility basics are covered.
- [ ] Environment variables are documented in `.env.example`, if needed.
- [ ] `WRITEUP.md` contains a concise 400–600 word discussion of decisions, AI usage, the enhancement, and next steps.

## Constraints

- No deployment or authentication is required.
- The app may assume a single user.
- Keep the implementation intentionally small and understandable.
- External libraries are welcome when their value is clear.
