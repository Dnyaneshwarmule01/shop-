import pool from '../config/db.js';
import { calculateBillTotals } from '../utils/billingCalculations.js';

export async function getAllBills(req, res, next) {
  try {
    const { rows: billRows } = await pool.query(
      `SELECT id, bill_number, customer_name, customer_phone, discount_type, discount_value,
              subtotal, discount_amount, grand_total, created_at
       FROM bills
       ORDER BY created_at DESC`
    );

    if (billRows.length === 0) {
      return res.json([]);
    }

    const { rows: itemRows } = await pool.query(
      `SELECT bill_id, product_id, product_name, selling_price, quantity, sale_type, weight_unit
       FROM bill_items`
    );

    const itemsByBill = new Map();
    itemRows.forEach((row) => {
      const list = itemsByBill.get(row.bill_id) || [];
      list.push({
        productId: row.product_id,
        name: row.product_name,
        sellingPrice: Number(row.selling_price),
        quantity: Number(row.quantity),
        saleType: row.sale_type === 'weight' ? 'weight' : 'piece',
        weightUnit: row.weight_unit || '',
      });
      itemsByBill.set(row.bill_id, list);
    });

    const formatted = billRows.map((bill) => ({
      id: bill.id,
      billNumber: bill.bill_number,
      customerName: bill.customer_name,
      customerPhone: bill.customer_phone || '',
      discountType: bill.discount_type,
      discountValue: Number(bill.discount_value),
      subtotal: Number(bill.subtotal),
      discountAmount: Number(bill.discount_amount),
      grandTotal: Number(bill.grand_total),
      createdAt:
        bill.created_at instanceof Date ? bill.created_at.toISOString() : bill.created_at,
      items: itemsByBill.get(bill.id) || [],
    }));

    return res.json(formatted);
  } catch (error) {
    return next(error);
  }
}

export async function createBill(req, res, next) {
  const {
    id,
    billNumber,
    customerName = 'Walk-in Customer',
    customerPhone = '',
    items = [],
    discountType = 'percent',
    discountValue = 0,
  } = req.body || {};

  if (!id || !billNumber || !Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ message: 'id, billNumber, and at least one bill item are required.' });
  }

  const connection = await pool.connect();

  try {
    await connection.query('BEGIN');

    const verifiedItems = [];

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.productId || !Number.isFinite(qty) || qty <= 0) {
        await connection.query('ROLLBACK');
        return res.status(400).json({ message: 'Each item must have a valid productId and positive quantity.' });
      }

      const { rows: productRows } = await connection.query(
        'SELECT id, name, selling_price, quantity, sale_type, weight_unit FROM products WHERE id = $1 FOR UPDATE',
        [item.productId]
      );

      if (productRows.length === 0) {
        await connection.query('ROLLBACK');
        return res.status(404).json({ message: `Product ${item.productId} not found.` });
      }

      const product = productRows[0];
      const saleType = product.sale_type === 'weight' ? 'weight' : 'piece';
      if (saleType === 'piece' && !Number.isInteger(qty)) {
        await connection.query('ROLLBACK');
        return res.status(400).json({ message: `Product "${product.name}" is sold by piece and requires a whole-number quantity.` });
      }
      if (Number(product.quantity) < qty) {
        await connection.query('ROLLBACK');
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.quantity}, requested: ${qty}.`,
        });
      }

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        sellingPrice: Number(product.selling_price),
        quantity: qty,
        saleType,
        weightUnit: saleType === 'weight' ? (product.weight_unit || 'kg') : '',
      });

      await connection.query(
        'UPDATE products SET quantity = quantity - $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [qty, product.id]
      );
    }

    const totals = calculateBillTotals(verifiedItems, discountType, discountValue);
    const createdAt = new Date();

    await connection.query(
      `INSERT INTO bills (
        id, bill_number, customer_name, customer_phone,
        discount_type, discount_value, subtotal, discount_amount, grand_total, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        String(id).trim(),
        String(billNumber).trim(),
        String(customerName).trim(),
        String(customerPhone).trim(),
        discountType === 'flat' ? 'flat' : 'percent',
        Number(discountValue) || 0,
        totals.subtotal,
        totals.discountAmount,
        totals.grandTotal,
        createdAt,
      ]
    );

    for (const item of verifiedItems) {
      await connection.query(
        `INSERT INTO bill_items (bill_id, product_id, product_name, selling_price, quantity, sale_type, weight_unit)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [String(id).trim(), item.productId, item.name, item.sellingPrice, item.quantity, item.saleType, item.weightUnit]
      );
    }

    await connection.query('COMMIT');

    return res.status(201).json({
      id: String(id).trim(),
      billNumber: String(billNumber).trim(),
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      items: verifiedItems,
      discountType: discountType === 'flat' ? 'flat' : 'percent',
      discountValue: Number(discountValue) || 0,
      ...totals,
      createdAt: createdAt.toISOString(),
    });
  } catch (error) {
    await connection.query('ROLLBACK');
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Bill ID or Bill Number already exists.' });
    }
    return next(error);
  } finally {
    connection.release();
  }
}
