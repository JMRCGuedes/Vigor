-- A Vigor é uma app pessoal: só é permitida uma conta.
create or replace function public.only_one_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from auth.users) >= 1 then
    raise exception 'Esta app só permite uma conta.';
  end if;
  return new;
end $$;

revoke execute on function public.only_one_user() from public, anon, authenticated;

create trigger only_one_user before insert on auth.users
  for each row execute function public.only_one_user();
