# Shop Management System

A modular React + Vite frontend for managing **Inventory**, **Staff**, and **Bill Generation**, connected to a Node.js/Express API with Supabase PostgreSQL.

## Tech Stack

- **Framework:** React + Vite (JavaScript)
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **Icons:** Lucide React
- **State Management:** React Context API
- **PDF Generation:** jsPDF
- **HTTP Client:** Axios
- **Database:** Supabase PostgreSQL (through the Express API)

## Core Modules

1. **Inventory Management** — Products, categories, purchase/selling prices, stock quantities, low-stock alerts, search & filters.
2. **Staff Management** — Employee ID, contact details, designation, joining date, salary, and Active/Inactive status.
3. **Bill Generation** — Customer details, product selection from inventory, quantity updates, automatic subtotal/discount/grand total calculations, invoice preview, PDF download, and bill history.

## Folder Structure

- `src/assets/` — Static images, logos, and icons.
- `src/components/` — Reusable UI primitives (`ui/`) and shared widgets (`common/`).
- `src/constants/` — Categories, designations, status enums, and app configuration.
- `src/context/` — Global state providers for Auth, Inventory, Staff, and Billing.
- `src/data/` — Initial dummy datasets used prior to backend integration.
- `src/features/` — Self-contained domain modules (`inventory/`, `staff/`, `billing/`).
- `src/hooks/` — Reusable custom hooks (`useDebounce`, `useLocalStorage`, `useModal`).
- `src/layouts/` — Responsive `DashboardLayout` and `AuthLayout`.
- `src/pages/` — Route-level page wrappers.
- `src/routes/` — Centralized route paths, route guards, and router configuration.
- `src/services/` — Axios API client and service adapters for the Express API.
- `src/utils/` — Pure calculation, formatting, validation, and jsPDF helpers.

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```
