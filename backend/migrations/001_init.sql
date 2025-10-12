create extension if not exists "uuid-ossp";

create table if not exists users (
  id uuid primary key,
  email text unique not null,
  password_hash text not null,
  role text not null default 'admin',
  created_at timestamptz default now()
);

create table if not exists cows (
  id uuid primary key,
  tag_number text unique not null,
  name text,
  breed text,
  sex text check (sex in ('M','F')),
  dob date,
  purchase_date date,
  purchase_price numeric,
  current_weight numeric,
  location text,
  status text not null default 'active' check (status in ('active','sold','dead')),
  notes text,
  photo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

create table if not exists transactions (
  id uuid primary key,
  cow_id uuid references cows(id) on delete set null,
  type text not null check (type in ('sale','purchase')),
  date date not null,
  counterparty text not null,
  price numeric not null check (price > 0),
  payment_method text not null,
  notes text,
  invoice_no text
);

create index if not exists idx_transactions_date on transactions(date);

create table if not exists expenses (
  id uuid primary key,
  date date not null,
  amount numeric not null check (amount > 0),
  category text not null check (category in ('feed','transport','vet','labor','other')),
  description text not null,
  related_cow_id uuid references cows(id)
);

create index if not exists idx_expenses_date on expenses(date);

create table if not exists medicines (
  id uuid primary key,
  name text not null,
  description text,
  default_dose text,
  frequency_days integer
);

create table if not exists medicine_logs (
  id uuid primary key,
  cow_id uuid references cows(id) on delete cascade,
  medicine_id uuid references medicines(id),
  medicine_name text,
  dose text not null,
  date_administered date not null,
  administered_by text not null,
  next_due_date date,
  notes text
);

create index if not exists idx_medicine_logs_next_due on medicine_logs(next_due_date);

create table if not exists weight_logs (
  id uuid primary key,
  cow_id uuid references cows(id) on delete cascade,
  date date not null,
  weight numeric not null,
  notes text
);

create index if not exists idx_weight_logs_date on weight_logs(date);

create table if not exists feeding_logs (
  id uuid primary key,
  cow_id uuid references cows(id),
  date date not null,
  feed_type text not null,
  quantity numeric not null,
  cost numeric not null,
  notes text
);
