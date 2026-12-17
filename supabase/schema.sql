-- Supabase schema for «ПУШКИН: ИСТОРИЯ ОДНОГО ВЫБОРА»
-- Run this SQL in your Supabase SQL Editor to enable cloud multiplayer sync across any devices.

create table if not exists public.game_rooms (
  room_code text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_rooms enable row level security;

-- Allow classroom hosts & teams to read and update rooms by room_code
create policy "Allow public read game_rooms"
  on public.game_rooms for select
  using (true);

create policy "Allow public insert game_rooms"
  on public.game_rooms for insert
  with check (true);

create policy "Allow public update game_rooms"
  on public.game_rooms for update
  using (true);

-- Enable Realtime for instant sync
alter publication supabase_realtime add table public.game_rooms;
