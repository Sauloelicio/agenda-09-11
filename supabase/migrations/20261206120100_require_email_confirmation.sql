-- ==============================================================================
-- CONFIRMAÇÃO REAL DE E-MAIL
--
-- Substitui a autoconfirmação introduzida em 20261112120000. A partir daqui:
--   * cadastros por senha só entram depois de clicar no link do GoTrue;
--   * contas OAuth (Google) continuam verificadas pelo próprio provedor;
--   * o papel de master só é concedido depois que o e-mail está confirmado,
--     impedindo que alguém crie a conta master antes do dono legítimo.
--
-- Idempotente: pode ser aplicada mais de uma vez.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Remove a autoconfirmação
-- ------------------------------------------------------------------------------
drop trigger if exists on_auth_user_created_auto_confirm on auth.users;
drop function if exists public.auto_confirm_new_user();

-- ------------------------------------------------------------------------------
-- 2. Master só depois do e-mail confirmado
-- ------------------------------------------------------------------------------
create or replace function public.register_master_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  -- O trigger roda em INSERT e em UPDATE de email_confirmed_at. Enquanto o
  -- e-mail não estiver confirmado, ninguém recebe o papel de master.
  if new.email_confirmed_at is null then
    return new;
  end if;

  if lower(new.email) = 'sauloelicio554@gmail.com' then
    insert into public.master_admins (user_id, note)
    values (new.id, 'super admin')
    on conflict (user_id) do nothing;

    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;

  return new;
end;
$$;

comment on function public.register_master_user() is
  'Concede o papel de super admin à conta master somente após email_confirmed_at.';

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant execute on function public.register_master_user() to supabase_auth_admin;
  end if;
end;
$$;

drop trigger if exists on_auth_user_created_master on auth.users;
create trigger on_auth_user_created_master
  after insert or update of email_confirmed_at on auth.users
  for each row
  execute function public.register_master_user();

-- ------------------------------------------------------------------------------
-- 3. Aplica o papel à conta master já existente (se confirmada)
-- ------------------------------------------------------------------------------
do $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
    from auth.users
   where lower(email) = 'sauloelicio554@gmail.com'
     and email_confirmed_at is not null
     and deleted_at is null
   limit 1;

  if v_user_id is not null then
    insert into public.master_admins (user_id, note)
    values (v_user_id, 'super admin')
    on conflict (user_id) do nothing;

    insert into public.user_roles (user_id, role)
    values (v_user_id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
end;
$$;
