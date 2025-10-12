import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/db.js';

const port = env.PORT;

async function start() {
  try {
    await pool.query('select 1');
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`CattleCare API listening on :${port}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
