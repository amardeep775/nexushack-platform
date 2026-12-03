import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`NexusHack API server running on http://localhost:${env.port}`);
  console.log(`Google Sheets sync mode: ${env.googleSheets.mode}`);
});
