import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { GroqCategorySuggester } from './category-suggester.js';
import { createApp } from './app.js';
import { JsonTransactionStore } from './transaction-store.js';

config({
  path: [
    fileURLToPath(new URL('../../.env.local', import.meta.url)),
    fileURLToPath(new URL('../../.env', import.meta.url)),
  ],
});

const port = Number(process.env.PORT) || 3001;
const dataPath = fileURLToPath(new URL('../data/transactions.json', import.meta.url));
const categorySuggester = process.env.GROQ_API_KEY
  ? new GroqCategorySuggester(process.env.GROQ_API_KEY, process.env.GROQ_MODEL)
  : undefined;
const app = createApp(new JsonTransactionStore(dataPath), categorySuggester);

app.listen(port, () => {
  console.log(`Budget Tracker API listening on http://localhost:${port}`);
});
