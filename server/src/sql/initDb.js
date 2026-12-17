import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import pool from '../config/db.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDatabase() {
  try {
    const schemaSql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
    const statements = schemaSql.split(';').map((statement) => statement.trim()).filter(Boolean);

    for (const statement of statements) {
      await pool.query(statement);
    }

    console.log('Supabase PostgreSQL schema initialized.');
  } finally {
    await pool.end();
  }
}

initDatabase().catch((error) => {
  console.error('Failed to initialize Supabase PostgreSQL schema:', error);
  process.exitCode = 1;
});
