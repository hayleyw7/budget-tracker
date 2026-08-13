import { fileURLToPath } from 'node:url';
import { GroqCategorySuggester } from './category-suggester.js';
import { createApp } from './app.js';
import { JsonTransactionStore } from './transaction-store.js';

for (const environmentFile of ['../../.env.local', '../../.env']) {
  try {
    process.loadEnvFile(fileURLToPath(new URL(environmentFile, import.meta.url)));
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
  }
}

const port = Number(process.env.PORT) || 3001;
const dataPath = fileURLToPath(new URL('../data/transactions.json', import.meta.url));
const categorySuggester = process.env.GROQ_API_KEY
  ? new GroqCategorySuggester(process.env.GROQ_API_KEY, process.env.GROQ_MODEL)
  : undefined;
const app = createApp(new JsonTransactionStore(dataPath), categorySuggester);

app.listen(port, () => {
  console.log(`Budget Tracker API listening on http://localhost:${port}`);
});
