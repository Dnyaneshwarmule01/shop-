import dotenv from 'dotenv';
import app from './app.js';
import { testConnection } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT);

async function startServer() {
  try {
    await testConnection();
  } catch (error) {
    console.warn(
      `Warning: PostgreSQL connection check failed (${error.message}). Check DATABASE_URL, DATABASE_SSL, and DATABASE_CA_CERT.`
    );
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
