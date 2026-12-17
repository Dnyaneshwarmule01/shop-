import pool from '../config/db.js';

function mapProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    purchasePrice: Number(row.purchase_price),
    sellingPrice: Number(row.selling_price),
    quantity: Number(row.quantity),
    lowStockThreshold: Number(row.low_stock_threshold),
    saleType: row.sale_type === 'weight' ? 'weight' : 'piece',
    weightUnit: row.weight_unit || '',
  };
}

export async function getAllProducts(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, category, purchase_price, selling_price, quantity, low_stock_threshold, sale_type, weight_unit
       FROM products
       ORDER BY created_at DESC, id ASC`
    );
    res.json(rows.map(mapProductRow));
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const {
      id,
      name,
      category,
      purchasePrice = 0,
      sellingPrice,
      quantity = 0,
      lowStockThreshold = 10,
      saleType = 'piece',
      weightUnit = '',
    } = req.body || {};

    if (!id || !name || !category || sellingPrice === undefined) {
      return res.status(400).json({ message: 'id, name, category, and sellingPrice are required.' });
    }

    const normalizedSaleType = saleType === 'weight' ? 'weight' : 'piece';
    if (normalizedSaleType === 'piece' && (!Number.isInteger(Number(quantity)) || Number(quantity) < 0)) {
      return res.status(400).json({ message: 'Piece products require a whole-number quantity.' });
    }
    if (normalizedSaleType === 'weight' && (!Number.isFinite(Number(quantity)) || Number(quantity) < 0)) {
      return res.status(400).json({ message: 'Weight products require a decimal quantity.' });
    }

    const normalizedName = String(name).trim();
    const normalizedCategory = String(category).trim();
    const { rows: existingRows } = await pool.query(
      `SELECT id, name, category, purchase_price, selling_price, quantity, low_stock_threshold, sale_type, weight_unit
       FROM products
       WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
         AND LOWER(TRIM(category)) = LOWER(TRIM($2))
         AND sale_type = $3
       LIMIT 1`,
      [normalizedName, normalizedCategory, normalizedSaleType]
    );

    if (existingRows.length > 0) {
      const existing = mapProductRow(existingRows[0]);
      const mergedQuantity = Number(existing.quantity) + Number(quantity);

      if (
        normalizedSaleType === 'piece'
        && (!Number.isInteger(mergedQuantity) || mergedQuantity < 0)
      ) {
        return res.status(400).json({ message: 'Piece products require a whole-number quantity.' });
      }
      if (
        normalizedSaleType === 'weight'
        && (!Number.isFinite(mergedQuantity) || mergedQuantity < 0)
      ) {
        return res.status(400).json({ message: 'Weight products require a decimal quantity.' });
      }

      await pool.query(
        `UPDATE products
         SET name = $1, category = $2, purchase_price = $3, selling_price = $4,
             quantity = $5, low_stock_threshold = $6, sale_type = $7, weight_unit = $8,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $9`,
        [
          normalizedName,
          normalizedCategory,
          Number(purchasePrice),
          Number(sellingPrice),
          mergedQuantity,
          Number(lowStockThreshold),
          normalizedSaleType,
          normalizedSaleType === 'weight' ? (weightUnit || 'kg') : '',
          existing.id,
        ]
      );

      return res.status(200).json({
        id: existing.id,
        name: normalizedName,
        category: normalizedCategory,
        purchasePrice: Number(purchasePrice),
        sellingPrice: Number(sellingPrice),
        quantity: mergedQuantity,
        lowStockThreshold: Number(lowStockThreshold),
        saleType: normalizedSaleType,
        weightUnit: normalizedSaleType === 'weight' ? (weightUnit || 'kg') : '',
      });
    }

    await pool.query(
      `INSERT INTO products (id, name, category, purchase_price, selling_price, quantity, low_stock_threshold, sale_type, weight_unit)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        String(id).trim(),
        String(name).trim(),
        String(category).trim(),
        Number(purchasePrice),
        Number(sellingPrice),
        Number(quantity),
        Number(lowStockThreshold),
        saleType === 'weight' ? 'weight' : 'piece',
        saleType === 'weight' ? (weightUnit || 'kg') : '',
      ]
    );

    const { rows } = await pool.query(
      `SELECT id, name, category, purchase_price, selling_price, quantity, low_stock_threshold, sale_type, weight_unit
       FROM products WHERE id = $1`,
      [String(id).trim()]
    );

    return res.status(201).json(mapProductRow(rows[0]));
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Product ID already exists.' });
    }
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const { rows: existingRows } = await pool.query(
      `SELECT id, name, category, purchase_price, selling_price, quantity, low_stock_threshold, sale_type, weight_unit
       FROM products WHERE id = $1`,
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const current = mapProductRow(existingRows[0]);
    const body = req.body || {};
    const nextProduct = {
      name: body.name !== undefined ? String(body.name).trim() : current.name,
      category: body.category !== undefined ? String(body.category).trim() : current.category,
      purchasePrice:
        body.purchasePrice !== undefined ? Number(body.purchasePrice) : current.purchasePrice,
      sellingPrice:
        body.sellingPrice !== undefined ? Number(body.sellingPrice) : current.sellingPrice,
      quantity: body.quantity !== undefined ? Number(body.quantity) : current.quantity,
      lowStockThreshold:
        body.lowStockThreshold !== undefined
          ? Number(body.lowStockThreshold)
          : current.lowStockThreshold,
      saleType:
        body.saleType !== undefined
          ? (body.saleType === 'weight' ? 'weight' : 'piece')
          : current.saleType,
      weightUnit: '',
    };
    nextProduct.weightUnit =
      nextProduct.saleType === 'weight'
        ? (body.weightUnit !== undefined ? body.weightUnit || 'kg' : current.weightUnit || 'kg')
        : '';

    if (
      nextProduct.saleType === 'piece' &&
      (!Number.isInteger(nextProduct.quantity) || nextProduct.quantity < 0)
    ) {
      return res.status(400).json({ message: 'Piece products require a whole-number quantity.' });
    }
    if (
      nextProduct.saleType === 'weight' &&
      (!Number.isFinite(nextProduct.quantity) || nextProduct.quantity < 0)
    ) {
      return res.status(400).json({ message: 'Weight products require a decimal quantity.' });
    }

    await pool.query(
      `UPDATE products
       SET name = $1, category = $2, purchase_price = $3, selling_price = $4,
           quantity = $5, low_stock_threshold = $6, sale_type = $7, weight_unit = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9`,
      [
        nextProduct.name,
        nextProduct.category,
        nextProduct.purchasePrice,
        nextProduct.sellingPrice,
        nextProduct.quantity,
        nextProduct.lowStockThreshold,
        nextProduct.saleType,
        nextProduct.weightUnit,
        id,
      ]
    );

    return res.json({ id, ...nextProduct });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM products WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json({ id });
  } catch (error) {
    if (error.code === '23503') {
      return res
        .status(409)
        .json({ message: 'Cannot delete a product that is referenced by existing bills.' });
    }
    return next(error);
  }
}
