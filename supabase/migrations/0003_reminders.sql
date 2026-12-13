-- Lembretes por notificação (Web Push)

create table public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz default now()
);

create table public.reminders (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  tz text not null default 'Europe/Lisbon',
  meals jsonb not null default '{"pa":"08:00","almoco":"13:00","lanche2":"16:30","jantar":"20:00"}',
  meals_on boolean not null default true,
  water_on boolean not null default true,
  water_every_h int not null default 2,
  water_from text not null default '09:00',
  water_to text not null default '21:00',
  weigh_on boolean not null default true,
  weigh_at text not null default '07:30',
  workout_on boolean not null default true,
  workout_at text not null default '18:30',
  updated_at timestamptz default now()
);

-- registo do que já foi enviado (evita duplicados)
create table public.reminder_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  date date not null,
  sent_at timestamptz default now(),
  primary key (user_id, key, date)
);

alter table public.push_subscriptions enable row level security;
alter table public.reminders enable row level security;
alter table public.reminder_log enable row level security;
create policy "own rows" on public.push_subscriptions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.reminders for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- reminder_log: só o serviço (service role) escreve/lê

-- Segredos do servidor (chave VAPID privada, segredo do cron). RLS sem políticas = só service role.
create table public.app_secrets (name text primary key, value text not null);
alter table public.app_secrets enable row level security;

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Depois de inserir os segredos em app_secrets (vapid_public, vapid_private, cron_secret):
-- select cron.schedule('vigor-reminders', '*/15 * * * *', $$
--   select net.http_post(
--     url := 'https://bnrpznsbultrjxsrrmgg.supabase.co/functions/v1/send-reminders',
--     headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from public.app_secrets where name='cron_secret')),
--     body := '{}'::jsonb, timeout_milliseconds := 20000);
-- $$);
