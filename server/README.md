# Shop Management System — Backend (Node.js + Express + MySQL)

## Setup

1. Configure MySQL credentials in `server/.env` (copy from `server/.env.example`):
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=shop_management
   ```

2. Install dependencies:
   ```bash
   cd server
   npm install
   ```

3. Initialize the database schema:
   ```bash
   npm run db:init
   ```
   This creates the tables without adding a default user. Add users to the `users` table with a bcrypt-hashed password; plaintext passwords are not accepted.
   The inventory categories table is initialized with Stainless Steel, Aluminium, Copper, Brass, Cast Iron, Non-Stick, Plastic, Glass, Ceramic, and Wooden. Existing `steel`, `copper`, and `pital` product categories are normalized to Stainless Steel, Copper, and Brass. Categories added from the inventory page are saved in MySQL; categories assigned to products cannot be deleted until those products are moved.
   The shop profile table is also initialized with the current shop details. Admin profile edits update the admin account and shop information together; shop details are reused in application branding and invoices.

4. Test the MySQL connection:
   ```bash
   npm run db:test
   ```

5. Start the Express API server:
   ```bash
   npm run dev
   ```

6. To connect the React frontend to MySQL instead of mock data, set `VITE_USE_MOCK_DATA="false"` in the root `.env` file.
