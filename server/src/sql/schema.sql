CREATE DATABASE IF NOT EXISTS shop_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shop_management;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'Owner',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  name VARCHAR(80) NOT NULL PRIMARY KEY,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO categories (name) VALUES
  ('Stainless Steel'),
  ('Aluminium'),
  ('Copper'),
  ('Brass'),
  ('Cast Iron'),
  ('Non-Stick'),
  ('Plastic'),
  ('Glass'),
  ('Ceramic'),
  ('Wooden');

CREATE TABLE IF NOT EXISTS shop_profile (
  id TINYINT UNSIGNED PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  tagline VARCHAR(200) NOT NULL DEFAULT '',
  address VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(30) NOT NULL DEFAULT '',
  email VARCHAR(150) NOT NULL DEFAULT '',
  gstin VARCHAR(30) NOT NULL DEFAULT ''
);

INSERT IGNORE INTO shop_profile (id, name, tagline, address, phone, email, gstin)
VALUES (
  1,
  'Apex Retail Mart',
  'Quality Goods & Everyday Essentials',
  '42 Market Street, Suite 100, Bengaluru 560001',
  '+91 98765 43210',
  'billing@apexretailmart.com',
  '29ABCDE1234F1Z5'
);

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  purchase_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  selling_price DECIMAL(10, 2) NOT NULL,
  quantity DECIMAL(12, 3) NOT NULL DEFAULT 0,
  low_stock_threshold DECIMAL(12, 3) NOT NULL DEFAULT 10,
  sale_type ENUM('piece', 'weight') NOT NULL DEFAULT 'piece',
  weight_unit VARCHAR(10) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS staff (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(150) DEFAULT '',
  designation VARCHAR(80) NOT NULL,
  joining_date DATE NOT NULL,
  salary DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bills (
  id VARCHAR(30) PRIMARY KEY,
  bill_number VARCHAR(30) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) DEFAULT '',
  discount_type ENUM('percent', 'flat') NOT NULL DEFAULT 'percent',
  discount_value DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bill_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id VARCHAR(30) NOT NULL,
  product_id VARCHAR(20) NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  selling_price DECIMAL(10, 2) NOT NULL,
  quantity DECIMAL(12, 3) NOT NULL,
  sale_type ENUM('piece', 'weight') NOT NULL DEFAULT 'piece',
  weight_unit VARCHAR(10) NOT NULL DEFAULT '',
  CONSTRAINT fk_bill_items_bill
    FOREIGN KEY (bill_id) REFERENCES bills(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_bill_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT
);
