-- Esquema da app Saúde (utilizador único, mas com RLS por utilizador)

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  sex text check (sex in ('m','f')) default 'm',
  birth_year int,
  height_cm numeric,
  start_weight numeric,
  start_date date default current_date,
  target_weight numeric,
  goal text check (goal in ('perder','ganhar','recomp','condicao')) default 'perder',
  pace numeric default 0.5,              -- kg por semana
  activity text default 'leve',          -- sedentario | leve | moderado | ativo
  equipment text[] default '{}',
  training_days int[] default '{1,2,3,5,7}', -- 1=seg … 7=dom
  water_goal_ml int default 2500,
  steps_goal int default 10000,
  sleep_goal_min int default 450,
  onboarded boolean default false,
  created_at timestamptz default now()
);

create table public.weights (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  kg numeric not null,
  unique (user_id, date)
);

create table public.measurements (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  waist numeric, chest numeric, arm numeric, hip numeric, thigh numeric,
  unique (user_id, date)
);

create table public.progress_photos (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  path text not null
);

create table public.food_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  meal text not null,
  name text not null,
  amount text,
  kcal numeric not null default 0,
  protein numeric not null default 0,
  carbs numeric not null default 0,
  fat numeric not null default 0,
  created_at timestamptz default now()
);
create index on public.food_logs (user_id, date);

create table public.pantry_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Outros',
  qty text,
  expires_on date,
  created_at timestamptz default now()
);

create table public.shopping_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  section text not null default 'Mercearia',
  qty text,
  checked boolean not null default false,
  created_at timestamptz default now()
);

create table public.workout_sessions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  title text not null,
  duration_min int,
  kcal int,
  sets jsonb not null default '[]',
  skipped boolean not null default false,
  created_at timestamptz default now()
);
create index on public.workout_sessions (user_id, date);

create table public.daily_stats (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  water_ml int not null default 0,
  steps int not null default 0,
  sleep_min int,
  primary key (user_id, date)
);

create table public.habits (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table public.habit_checks (
  habit_id bigint not null references public.habits(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null default current_date,
  primary key (habit_id, date)
);

create table public.goals (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  current numeric not null default 0,
  target numeric not null,
  unit text,
  lower_is_better boolean not null default false,
  created_at timestamptz default now()
);

-- RLS: cada utilizador só vê e altera o que é seu
do $$
declare t text;
begin
  foreach t in array array['profiles','weights','measurements','progress_photos','food_logs',
    'pantry_items','shopping_items','workout_sessions','daily_stats','habits','habit_checks','goals']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Fotos de progresso (bucket privado, pasta = user id)
insert into storage.buckets (id, name, public) values ('progress', 'progress', false)
  on conflict (id) do nothing;
create policy "own progress photos" on storage.objects for all to authenticated
  using (bucket_id = 'progress' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'progress' and (storage.foldername(name))[1] = (select auth.uid())::text);
