import pool from '../config/db.js';

function mapShopProfile(row) {
  return {
    name: row.name,
    tagline: row.tagline,
    address: row.address,
    phone: row.phone,
    email: row.email,
    gstin: row.gstin,
  };
}

export async function getShopProfile(_req, res, next) {
  try {
    const { rows } = await pool.query(
      'SELECT name, tagline, address, phone, email, gstin FROM shop_profile WHERE id = 1'
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Shop profile has not been configured.' });
    }
    return res.json(mapShopProfile(rows[0]));
  } catch (error) {
    return next(error);
  }
}
