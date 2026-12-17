import dotenv from 'dotenv';
import app from './app.js';
import { testConnection } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await testConnection();
  } catch (error) {
    console.warn(
      `Warning: MySQL connection check failed (${error.message}). Check server/.env and ensure MySQL is running.`
    );
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
