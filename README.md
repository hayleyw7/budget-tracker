# Budget Tracker

A full-stack personal budget tracker for recording income and expenses, reviewing financial totals, and searching or filtering transaction history.

The original take-home exercise is available as [Markdown](docs/assignment-brief.md) or [PDF](docs/assignment-brief.pdf).

## Core Features

- View all transactions in a table or card list.
- Add a transaction with client-side validation.
- Delete existing transactions in the UI; update support is available through the REST API.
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

The enhancement does not change the project's Node or dependency requirements.

## Project Structure

The application uses a small npm-workspace monorepo:

```text
budget-tracker/
├── client/                 # React frontend
├── server/                 # Express REST API and JSON data store
├── docs/
│   ├── assignment-brief.md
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

`npm run dev` starts both services in watch mode:

| URL | Purpose |
| --- | --- |
| <http://localhost:5173> | Budget Tracker web application |
| <http://localhost:3001> | API information and links |
| <http://localhost:3001/api/health> | API health check; returns `{"status":"ok"}` |

Open the frontend URL to use the application. Vite proxies browser `/api` requests to the Express server. Press `Ctrl+C` in the terminal to stop both services.

The JSON data file is created automatically at `server/data/transactions.json` after the first transaction is saved. It is intentionally ignored by Git so each local checkout starts empty.

## Environment Variables

AI suggestions use a Groq API key. Copy `.env.example` to the ignored root `.env.local`, then add a key. The server loads `.env.local` before `.env`; never commit the key or expose it through a `VITE_` variable:

```dotenv
GROQ_API_KEY=your-key
GROQ_MODEL=llama-3.1-8b-instant
```

`GROQ_MODEL` is optional and defaults to `llama-3.1-8b-instant`. Without a key, or whenever Groq is unavailable, no automatic suggestion is made and the category remains available for manual entry. The API uses port `3001` by default and accepts `PORT` when another port is needed.

### Optional reviewer key file

An `.env.local` file may be provided separately through a private channel so reviewers can exercise the live AI path without placing a credential in GitHub. If you receive that file:

1. Place it in the repository root beside `package.json`.
2. Keep the filename exactly `.env.local`; do not add a `VITE_` prefix to either variable.
3. Run `npm install`, then `npm run dev`.
4. Open <http://localhost:5173> and enter a description such as `Flight to Denver`.
5. Wait briefly and confirm the category note changes to “Suggested with AI.”

The file is ignored by Git and read only by the Express server. The application remains fully usable without it; categories are entered manually.

## Available Commands

Run these from the repository root:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the client and server in watch mode |
| `npm run build` | Build both production applications |
| `npm run typecheck` | Type-check both workspaces |
| `npm test` | Run the server and client test suites |

The enhancement reuses the existing Vitest, Testing Library, and Supertest setup; it does not introduce a new test framework.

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
| `GET` | `/` | Return API information and local links |
| `GET` | `/api/health` | Check whether the API is running |
| `POST` | `/api/category-suggestion` | Suggest a category using the configured AI provider |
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

### AI-powered category suggestions

After the user pauses while entering a transaction description, the form makes a debounced server request for a Groq-generated category. The provider key remains server-side. Without a configured key, or if the provider request fails, no automatic suggestion is made and the user can enter a category manually. Stale requests cannot overwrite newer input, and users can always replace or clear an AI suggestion.

## Documentation

- [Project writeup](WRITEUP.md)
- Original assignment brief: [Markdown](docs/assignment-brief.md) · [PDF](docs/assignment-brief.pdf)

## Submission Checklist

- [x] The app starts locally from the documented commands.
- [x] All required API endpoints work.
- [x] Transactions can be created, viewed, and deleted in the UI; updates are supported by the required API endpoint.
- [x] Summary totals are correct.
- [x] Filters and search work.
- [x] One meaningful enhancement is complete and documented.
- [x] TypeScript types are meaningful and avoid unnecessary `any` usage.
- [x] Accessibility basics are covered.
- [x] Optional environment variables and no-key behavior are documented.
- [x] `WRITEUP.md` contains a concise discussion of decisions, AI usage, the enhancement, and next steps.

## Constraints

- No deployment or authentication is required.
- The app may assume a single user.
- Keep the implementation intentionally small and understandable.
- External libraries are welcome when their value is clear.
