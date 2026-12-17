import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
      [String(email).trim()]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const validPassword = await bcrypt.compare(String(password), user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'dev_shop_management_secret_key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  let connection;
  let transactionStarted = false;
  try {
    const userId = req.user?.id;
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const shopProfile = req.body?.shopProfile;

    if (!userId) {
      return res.status(401).json({ message: 'Authenticated account could not be identified.' });
    }
    if (!name || name.length > 120) {
      return res.status(400).json({ message: 'Name is required and must be 120 characters or fewer.' });
    }
    if (
      !email ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({ message: 'Enter a valid email address (maximum 150 characters).' });
    }

    if (shopProfile !== undefined) {
      if (!shopProfile || typeof shopProfile !== 'object' || Array.isArray(shopProfile)) {
        return res.status(400).json({ message: 'Shop profile must be an object.' });
      }
      const requiredShopFields = ['name', 'tagline', 'address', 'phone', 'email', 'gstin'];
      for (const field of requiredShopFields) {
        if (typeof shopProfile[field] !== 'string') {
          return res.status(400).json({ message: `Shop profile field "${field}" must be text.` });
        }
      }
      const limits = { name: 150, tagline: 200, address: 255, phone: 30, email: 150, gstin: 30 };
      for (const [field, limit] of Object.entries(limits)) {
        if (shopProfile[field].trim().length > limit) {
          return res.status(400).json({
            message: `Shop ${field} must be ${limit} characters or fewer.`,
          });
        }
      }
      if (!shopProfile.name.trim()) {
        return res.status(400).json({ message: 'Shop name is required.' });
      }
      if (
        shopProfile.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shopProfile.email.trim())
      ) {
        return res.status(400).json({ message: 'Enter a valid shop email address.' });
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;
    await connection.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, userId]);
    const [rows] = await connection.query(
      'SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (rows.length === 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({ message: 'Admin account not found.' });
    }

    if (shopProfile) {
      await connection.query(
        `UPDATE shop_profile
         SET name = ?, tagline = ?, address = ?, phone = ?, email = ?, gstin = ?
         WHERE id = 1`,
        [
          shopProfile.name.trim(),
          shopProfile.tagline.trim(),
          shopProfile.address.trim(),
          shopProfile.phone.trim(),
          shopProfile.email.trim(),
          shopProfile.gstin.trim(),
        ]
      );
    }
    const [shopRows] = shopProfile
      ? await connection.query(
          'SELECT name, tagline, address, phone, email, gstin FROM shop_profile WHERE id = 1'
        )
      : [[]];
    await connection.commit();
    transactionStarted = false;

    return res.json(
      shopProfile
        ? { user: rows[0], shopProfile: shopRows[0] }
        : rows[0]
    );
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'That email address is already associated with an account.' });
    }
    return next(error);
  } finally {
    if (connection) connection.release();
  }
}
