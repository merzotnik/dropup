import { createApp } from './app.js';
import { pool } from './db/pool.js';

const PORT = 3000;

createApp({ pool }).listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
