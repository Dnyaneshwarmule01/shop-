# Shop Management API (Supabase PostgreSQL)

The Express API uses Supabase PostgreSQL. The browser only connects to this API; keep the Supabase database URL on the server and never put it in a `VITE_` variable.

## Configure Supabase

1. Create a Supabase project.
2. In the Supabase dashboard, open **Connect** and copy the PostgreSQL **Session pooler** connection string. Use the session pooler for the long-running Render API service.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` to that connection string. Keep the password private.
4. Initialize the empty database:

   ```bash
   npm install
   npm run db:init
   ```

   The idempotent schema creates the application tables and default inventory categories. It does not create an admin account or insert inventory products.

5. Create the first admin interactively. The password is hidden and hashed before it is stored:

   ```bash
   npm run admin:create
   ```

   This command refuses to run if the `users` table already contains an account.

6. Test the connection and start the API:

   ```bash
   npm run db:test
   npm start
   ```

   The health endpoint is `/api/health`.

## Render environment

Set `DATABASE_URL`, `DATABASE_SSL=true`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_ORIGIN` in the Render service environment. Set `CLIENT_ORIGIN` to the deployed Netlify origin. Initialize the schema against Supabase with `npm run db:init` before deploying the API.

## Frontend environment

Set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL` to the Render API URL ending in `/api` in Netlify, then redeploy.
