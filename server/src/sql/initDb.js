import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
  });

  try {
    const schemaSql = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
    const databaseName = mysql.escapeId(process.env.DB_NAME);
    const resolvedSchema = schemaSql
      .replaceAll('{{DB_NAME}}', databaseName)
      .replaceAll('{{DB_NAME_RAW}}', process.env.DB_NAME);
    await connection.query(resolvedSchema);

    const migrations = [
      `ALTER TABLE products MODIFY quantity DECIMAL(12, 3) NOT NULL DEFAULT 0`,
      `ALTER TABLE products MODIFY low_stock_threshold DECIMAL(12, 3) NOT NULL DEFAULT ${Number(process.env.DEFAULT_LOW_STOCK_THRESHOLD || 0)}`,
      `ALTER TABLE bill_items MODIFY quantity DECIMAL(12, 3) NOT NULL`,
    ];
    for (const sql of migrations) {
      await connection.query(sql);
    }

    const categoryMappings = [
      ['Copper', 'copper'],
      ['Stainless Steel', 'steel'],
      ['Brass', 'pital'],
    ];
    for (const [newCategory, oldCategory] of categoryMappings) {
      await connection.query(
        'UPDATE products SET category = ? WHERE LOWER(category) = ?',
        [newCategory, oldCategory]
      );
    }

    await connection.query(
      `DELETE FROM categories
       WHERE LOWER(name) IN ('steel', 'pital')`
    );
    await connection.query(
      `UPDATE categories SET name = 'Copper' WHERE LOWER(name) = 'copper'`
    );
    await connection.query(
      `DELETE FROM categories
       WHERE name NOT IN (
         'Stainless Steel', 'Aluminium', 'Copper', 'Brass', 'Cast Iron',
         'Non-Stick', 'Plastic', 'Glass', 'Ceramic', 'Wooden'
       )
       AND NOT EXISTS (
         SELECT 1 FROM products WHERE products.category = categories.name
       )`
    );
    await connection.query(
      `INSERT IGNORE INTO categories (name) VALUES
       ('Stainless Steel'), ('Aluminium'), ('Copper'), ('Brass'), ('Cast Iron'),
       ('Non-Stick'), ('Plastic'), ('Glass'), ('Ceramic'), ('Wooden')`
    );

    const [productSaleType] = await connection.query(
      `SELECT COUNT(*) AS count FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'sale_type'`
    );
    if (Number(productSaleType[0].count) === 0) {
      await connection.query(
        `ALTER TABLE products
         ADD COLUMN sale_type ENUM('piece', 'weight') NOT NULL DEFAULT 'piece' AFTER low_stock_threshold,
         ADD COLUMN weight_unit VARCHAR(10) NOT NULL DEFAULT '' AFTER sale_type`
      );
    }

    const [billSaleType] = await connection.query(
      `SELECT COUNT(*) AS count FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bill_items' AND COLUMN_NAME = 'sale_type'`
    );
    if (Number(billSaleType[0].count) === 0) {
      await connection.query(
        `ALTER TABLE bill_items
         ADD COLUMN sale_type ENUM('piece', 'weight') NOT NULL DEFAULT 'piece',
         ADD COLUMN weight_unit VARCHAR(10) NOT NULL DEFAULT ''`
      );
    }

    console.log('Database schema initialized successfully.');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((error) => {
  console.error('Database initialization failed:', error.message);
  process.exit(1);
});
