import pool from '../config/db.js';

export async function getAllCategories(_req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT name FROM categories
       UNION
       SELECT DISTINCT category AS name FROM products
       ORDER BY name`
    );
    return res.json(rows.map((row) => row.name));
  } catch (error) {
    return next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const rawName = req.body?.name;
    if (typeof rawName !== 'string' || !rawName.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const name = rawName.trim();
    if (name.length > 80) {
      return res.status(400).json({ message: 'Category name must be 80 characters or fewer.' });
    }

    const [existingRows] = await pool.query(
      `SELECT name FROM categories WHERE name = ?
       UNION
       SELECT category AS name FROM products WHERE category = ?
       LIMIT 1`,
      [name, name]
    );
    if (existingRows.length > 0) {
      return res.status(409).json({ message: 'Category already exists.' });
    }

    await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
    return res.status(201).json({ name });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Category already exists.' });
    }
    return next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const name = req.params.name.trim();
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const [productRows] = await pool.query(
      'SELECT COUNT(*) AS product_count FROM products WHERE category = ?',
      [name]
    );
    if (Number(productRows[0].product_count) > 0) {
      return res.status(409).json({
        message: 'Move all products to another category before deleting this category.',
      });
    }

    const [result] = await pool.query('DELETE FROM categories WHERE name = ?', [name]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    return res.json({ name });
  } catch (error) {
    return next(error);
  }
}
