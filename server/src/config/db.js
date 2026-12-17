import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set to the Supabase PostgreSQL connection string.');
}

const connectionUrl = new URL(process.env.DATABASE_URL);
for (const parameter of ['sslmode', 'sslrootcert', 'sslcert', 'sslkey', 'sslpassword']) {
  connectionUrl.searchParams.delete(parameter);
}

const caCertificate = process.env.DATABASE_CA_CERT?.replace(/\\n/g, '\n');
const pool = new Pool({
  connectionString: connectionUrl.toString(),
  ssl: process.env.DATABASE_SSL === 'false'
    ? false
    : {
        rejectUnauthorized: true,
        ...(caCertificate ? { ca: caCertificate } : {}),
      },
  max: 10,
});

export async function testConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    console.log('Supabase PostgreSQL connected.');
  } finally {
    client.release();
  }
}

export default pool;
