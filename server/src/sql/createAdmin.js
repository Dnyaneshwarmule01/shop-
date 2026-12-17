import bcrypt from 'bcryptjs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import dotenv from 'dotenv';
import pool from '../config/db.js';

dotenv.config();

function readHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal to enter the admin password safely.');
  }

  return new Promise((resolve, reject) => {
    const onData = (buffer) => {
      for (const character of buffer.toString()) {
        if (character === '\u0003') {
          cleanup();
          stdout.write('\n');
          reject(new Error('Admin creation cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          stdout.write('\n');
          resolve(password);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          password = password.slice(0, -1);
        } else {
          password += character;
        }
      }
    };

    let password = '';
    const cleanup = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
    };

    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function createAdmin() {
  const prompt = createInterface({ input: stdin, output: stdout });
  let name;
  let email;
  try {
    name = (await prompt.question('Admin name: ')).trim();
    email = (await prompt.question('Admin email: ')).trim().toLowerCase();
  } finally {
    prompt.close();
  }

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A name and valid email address are required.');
  }

  const password = await readHidden('Admin password (input hidden): ');
  if (password.length < 12) {
    throw new Error('Use an admin password with at least 12 characters.');
  }

  try {
    const { rows } = await pool.query('SELECT COUNT(*) AS user_count FROM users');
    if (Number(rows[0].user_count) > 0) {
      throw new Error('Admin bootstrap is only allowed when the users table is empty.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)`,
      ['ADM-001', name, email, passwordHash, 'Admin']
    );
    console.log(`Admin account created for ${email}.`);
  } finally {
    await pool.end();
  }
}

createAdmin().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
