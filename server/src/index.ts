import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { JsonTransactionStore } from './transaction-store.js';

const port = Number(process.env.PORT) || 3001;
const dataPath = fileURLToPath(new URL('../data/transactions.json', import.meta.url));
const app = createApp(new JsonTransactionStore(dataPath));

app.listen(port, () => {
  console.log(`Budget Tracker API listening on http://localhost:${port}`);
});
