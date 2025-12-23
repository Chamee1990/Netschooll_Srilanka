-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Users Table
create table if not exists users (
  username text primary key,
  password text not null,
  role text not null check (role in ('admin', 'viewer', 'student')),
  assigned_classes text[],
  linked_student_id text
);

-- Insert Default Admin (if not exists)
insert into users (username, password, role)
values ('admin', 'admin123', 'admin')
on conflict (username) do nothing;

-- Create Students Table
create table if not exists students (
  id text primary key,
  name text not null,
  nic text,
  class_grade text not null,
  guardian_name text not null,
  phone text not null,
  whatsapp text,
  address text,
  admission_date date not null,
  monthly_fee_amount numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Attendance Table
create table if not exists attendance (
  id uuid default uuid_generate_v4() primary key,
  student_id text references students(id) on delete cascade not null,
  date date not null,
  status text not null check (status in ('Present', 'Absent')),
  unique(student_id, date)
);

-- Create Fees Table
create table if not exists fees (
  id uuid default uuid_generate_v4() primary key,
  student_id text references students(id) on delete cascade not null,
  month text not null,
  year integer not null,
  status text not null check (status in ('Paid', 'Not Paid')),
  amount numeric not null,
  paid_date date,
  payment_slip jsonb
);

-- Create Tute Definitions Table
create table if not exists tute_definitions (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  class_grade text not null,
  created_date date default timezone('utc'::text, now()) not null
);

-- Create Tutes Table (Student Tute Records)
create table if not exists tutes (
  id uuid default uuid_generate_v4() primary key,
  student_id text references students(id) on delete cascade not null,
  tute_id uuid references tute_definitions(id) on delete cascade not null,
  title text not null,
  issued boolean default false,
  issued_date date
);
