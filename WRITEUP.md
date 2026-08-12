# Budget Tracker Writeup

## What I Built

I built a full-stack personal budget tracker with a React and TypeScript frontend and an Express and TypeScript API. Users can create, delete, search, and filter income and expense transactions in the interface, while the API also provides the required update endpoint. The dashboard calculates income, expenses, and current balance. Transactions persist in a local JSON file, keeping the project easy to run without database setup. The interface uses semantic structure, associated labels, visible focus states, status messages, and responsive layouts.

## Notable Decisions

I kept transaction rules authoritative at the API boundary with Zod validation and used typed contracts on both sides. After successful mutations, the client refreshes server-derived totals rather than duplicating financial calculations in React. Local JSON storage fits the assignment's single-user scope and keeps the architecture understandable, although it would not be appropriate for concurrent production traffic.

For the product enhancement, I chose AI-powered category suggestions because categorization is repeated for every entry and small reductions in friction add up. The form first applies a transparent, type-specific keyword matcher. After a short typing debounce, the browser asks the Express server for a Groq suggestion. This hybrid design makes the interface feel immediate and remains useful with no API key, a network problem, or provider downtime.

The Groq key stays server-side in an ignored environment file. Inputs are length-limited before reaching the provider, output must be valid JSON containing a short nonempty category, and provider failures return generic errors. The prompt directs the model to ignore instructions inside descriptions. Cleanup prevents stale responses from replacing newer input, while a manual-edit guard ensures the user's category always wins.

## How I Used AI

I used OpenAI Codex as a collaborative coding assistant during implementation. I directed it to inspect the existing architecture, keep the enhancement isolated, add happy- and sad-path tests, document the data flow, and run repository-wide checks. AI helped draft the provider boundary, validation cases, interaction tests, and implementation notes.

I still made and reviewed the product and security decisions. In particular, I selected a server-backed Groq integration with a deterministic fallback, required secrets to remain outside tracked files, preserved manual overrides, and kept unrelated enhancement ideas out of this branch. Test feedback helped refine asynchronous behavior so local suggestions appear immediately, AI requests remain debounced, and old responses are ignored.

## What I Would Do Next

With more time, I would add browser-level end-to-end coverage, rate limiting, request timeouts, and provider observability. For production, I would add authentication and per-user data isolation, migrate persistence to a transactional database, and evaluate suggestion quality with anonymized representative descriptions. I would also let users accept or reject suggestions explicitly and use that feedback to improve the deterministic rules without sending sensitive financial text anywhere unnecessarily.
