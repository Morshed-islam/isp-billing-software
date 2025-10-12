import { pool } from '../src/config/db.js';
import fs from 'fs';
import path from 'path';

async function run() {
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query(`create table if not exists _migrations (id serial primary key, filename text unique not null, run_at timestamptz default now())`);
    const ran = await client.query('select filename from _migrations');
    const ranSet = new Set(ran.rows.map((r: any) => r.filename));
    for (const file of files) {
      if (ranSet.has(file)) continue;
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query(sql);
      await client.query('insert into _migrations(filename) values ($1)', [file]);
      // eslint-disable-next-line no-console
      console.log('Ran migration', file);
    }
    await client.query('commit');
  } catch (e) {
    await client.query('rollback');
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
