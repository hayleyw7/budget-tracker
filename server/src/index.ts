import { app } from './app.js';

const port = Number(process.env.PORT) || 3001;

app.listen(port, () => {
  console.log(`Budget Tracker API listening on http://localhost:${port}`);
});
