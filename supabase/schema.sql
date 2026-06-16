-- Neuro Atlas Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Items table: stores cultural objects
create table if not exists items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('film', 'book', 'album', 'song')),
  title text not null,
  creator text not null,
  year integer,
  note text,
  tags text[] default '{}',
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security
alter table items enable row level security;

-- Allow all operations for now (unauthenticated access for MVP)
-- Replace with user-specific policies when auth is added
create policy "Allow all access for MVP" on items
  for all using (true)
  with check (true);

-- Create index for faster queries
create index items_created_at_idx on items(created_at desc);
create index items_user_id_idx on items(user_id);

-- Analysis results table (optional, for future persistence)
create table if not exists analyses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  items jsonb not null,
  result jsonb not null,
  created_at timestamp with time zone default now()
);

alter table analyses enable row level security;

create policy "Allow all access for MVP" on analyses
  for all using (true)
  with check (true);
