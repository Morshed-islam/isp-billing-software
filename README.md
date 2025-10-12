## CattleCare - Small Farm Management

CattleCare is a production-ready, full-stack web app for managing a small cattle farm (≈30 cows). It includes PostgreSQL schema with migrations, seed data, a secure Node.js + Express API, and a React frontend.

### Tech Stack
- Backend: Node.js, Express, TypeScript, PostgreSQL (pg)
- Frontend: React (Vite + TS), React Router, React Hook Form
- Auth: JWT, bcrypt
- Validation: zod
- Exports: CSV (json2csv)

### Repository Structure
```
backend/
  src/
    config/ (env, db)
    middleware/ (auth, validate, error)
    routes/ (auth, cows, transactions, expenses, medicines, weights, feeding, reports, export, schedule)
    utils/ (pagination, csv)
    app.ts, server.ts
  migrations/ (SQL)
  scripts/ (run migrations, seed)
  .env.example
frontend/
  src/
    auth/, components/, pages/
    main.tsx, App.tsx, styles.css
  index.html
Dockerfile (both apps)
docker-compose.yml
```

### Database Schema (PostgreSQL)
See `backend/migrations/001_init.sql`. Key tables:
- `cows(id uuid, tag_number unique, name, breed, sex, dob, purchase_date, purchase_price, current_weight, location, status, notes, photo_url, timestamps, deleted_at)`
- `transactions(id uuid, cow_id, type: sale|purchase, date, counterparty, price, payment_method, notes, invoice_no)`
- `expenses(id uuid, date, amount, category: feed|transport|vet|labor|other, description, related_cow_id)`
- `medicines(id, name, description, default_dose, frequency_days)`
- `medicine_logs(id, cow_id, medicine_id?, medicine_name, dose, date_administered, administered_by, next_due_date?, notes)`
- `weight_logs(id, cow_id, date, weight, notes)`
- `feeding_logs(id, cow_id?, date, feed_type, quantity, cost, notes)`
- `users(id, email unique, password_hash, role, created_at)`

### Migrations & Seeding
- Configure DB in `backend/.env` using `backend/.env.example` as reference.
- Install deps and run migrations:
```bash
cd backend
npm install
npm run migrate
```
- Seed sample data (30 cows with tags C001..C030 plus logs/tx/expenses):
```bash
npm run seed
```

Admin login after seed: `admin@cattle.care` / `password123`.

### Backend
- Start dev server:
```bash
cd backend
npm run dev
```
- Build + start:
```bash
npm run build && npm start
```

#### Auth Endpoints
- `POST /auth/register {email,password}`
- `POST /auth/login {email,password}` -> `{token}`

All other endpoints require `Authorization: Bearer <token>`.

#### Core API Endpoints
- Cows: `GET /api/cows?search=&status=&page=&limit=`, `POST /api/cows`, `GET /api/cows/:id`, `GET /api/cows/:id/history`, `PUT /api/cows/:id`, `DELETE /api/cows/:id` (soft)
- Transactions: `POST /api/transactions`, `GET /api/transactions?cow_id=&from=&to=`
- Expenses: `POST /api/expenses`, `GET /api/expenses?category=&from=&to=`
- Medicines: `POST /api/medicines/master`, `POST /api/medicines/administer`, `GET /api/schedule/vaccines`
- Weights: `POST /api/weights`
- Feeding: `POST /api/feeding`
- Reports: `GET /api/reports/pnl?from=YYYY-MM-DD&to=YYYY-MM-DD`, `GET /api/reports/monthly-pnl?year=YYYY`, `GET /api/reports/expense-breakdown?from&to`, `GET /api/reports/dashboard`
- Exports: `GET /api/export/cows`, `GET /api/export/transactions?date_from&date_to`, `GET /api/export/expenses?date_from&date_to&category`

Validation highlights:
- `tag_number` required unique
- All monetary values positive
- Dates not in the future (except optional `next_due_date` in medicines logs)
- On `sale` transaction: price required and cow status becomes `sold`

### Frontend
- Configure API URL via Vite env: create `frontend/.env` with `VITE_API_URL=http://localhost:4000`.
- Dev server:
```bash
cd frontend
npm install
npm run dev
```
- Pages: Login, Dashboard (cards + upcoming vaccines), Cows list (search/filter), Cow detail (history tabs simplified), Reports (monthly P&L and expense breakdown), Medicines (master + upcoming), Settings.

### CSV Export
- Download from endpoints: `/api/export/cows`, `/api/export/transactions`, `/api/export/expenses` with optional filters.

### Docker (Local)
- One command to run everything:
```bash
docker-compose up --build
```
- Backend will need migrations then seed (run inside backend container):
```bash
docker compose exec backend node scripts/run-migrations.js # or npm run migrate if ts-node available
```
If using the provided image build, add a step or run `npm run migrate && npm run seed` manually after the DB is up.

### Deployment
- Provision PostgreSQL (e.g., managed service). Set `DATABASE_URL` accordingly.
- Build backend image and run with envs: `DATABASE_URL`, `PORT`, `JWT_SECRET`, `CORS_ORIGIN`.
- Build frontend with `VITE_API_URL` pointed to the backend URL, then serve the built assets (`vite preview` or static hosting + reverse proxy for API).
- Recommended: use Nginx to serve frontend and proxy `/auth` and `/api` to backend.

### Sample curl
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/auth/login -H 'Content-Type: application/json' -d '{"email":"admin@cattle.care","password":"password123"}' | jq -r .token)
# List cows
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/cows
```
