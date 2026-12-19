-- A Vigor passa a aceitar várias contas. Cada pessoa só vê os seus dados (RLS por user_id).

drop trigger if exists only_one_user on auth.users;
drop function if exists public.only_one_user();

-- habit_checks: só se pode marcar hábitos próprios (antes bastava acertar no habit_id de outra pessoa)
drop policy if exists "own rows" on public.habit_checks;
create policy "own rows" on public.habit_checks for all to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

-- O mesmo telemóvel pode passar de uma conta para outra: a subscrição push (endpoint único)
-- fica sempre com quem a ativou por último, para os lembretes não irem para a pessoa errada.
create or replace function public.claim_push_subscription(p_endpoint text, p_p256dh text, p_auth text, p_user_agent text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'não autenticado'; end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
  values (auth.uid(), p_endpoint, p_p256dh, p_auth, left(p_user_agent, 200))
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        user_agent = excluded.user_agent, created_at = now();
end $$;
revoke execute on function public.claim_push_subscription(text, text, text, text) from public, anon;
grant execute on function public.claim_push_subscription(text, text, text, text) to authenticated;

create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);
create index if not exists habit_checks_user_id_idx on public.habit_checks (user_id);
