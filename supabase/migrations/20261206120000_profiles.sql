-- ==============================================================================
-- PROFILES
--
-- Perfil público mínimo de cada usuário autenticado. Serve para:
--   * persistir nome/avatar vindos do Google ou do cadastro por senha;
--   * expor provider e email_verified para a UI sem ler auth.users;
--   * permitir que o usuário atualize apenas nome e avatar (nunca o e-mail
--     nem a marcação de verificação).
--
-- Idempotente: pode ser aplicada mais de uma vez.
-- ==============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  provider text not null default 'email',
  email_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Perfil do usuário autenticado; dados públicos mínimos sincronizados com auth.users.';

alter table public.profiles enable row level security;

-- O usuário lê o próprio perfil. Não há leitura de perfis alheios.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid());

-- O usuário atualiza o próprio perfil, mas só pode alterar full_name/avatar_url
-- (o grant de coluna abaixo restringe os campos graváveis).
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
-- Apenas estas colunas podem ser atualizadas pelo cliente autenticado.
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- ------------------------------------------------------------------------------
-- Sincronização com auth.users
-- ------------------------------------------------------------------------------
create or replace function public.sync_user_profile()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, pg_temp
as $$
declare
  v_provider text;
  v_verified boolean;
begin
  v_provider := coalesce(nullif(new.raw_app_meta_data->>'provider', ''), 'email');
  -- Contas OAuth têm o e-mail verificado pelo provedor; contas por senha só
  -- ficam verificadas depois do clique no link enviado pelo GoTrue.
  v_verified := new.email_confirmed_at is not null or v_provider <> 'email';

  insert into public.profiles (
    id, email, full_name, avatar_url, provider, email_verified, created_at, updated_at
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    v_provider,
    v_verified,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.profiles.full_name, excluded.full_name),
        avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
        provider = excluded.provider,
        email_verified = excluded.email_verified,
        updated_at = now();

  return new;
end;
$$;

comment on function public.sync_user_profile() is
  'Cria/atualiza public.profiles a partir de auth.users (INSERT e confirmação de e-mail).';

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant execute on function public.sync_user_profile() to supabase_auth_admin;
  end if;
end;
$$;

drop trigger if exists on_auth_user_profile_sync on auth.users;
create trigger on_auth_user_profile_sync
  after insert or update of email_confirmed_at, email, raw_user_meta_data on auth.users
  for each row
  execute function public.sync_user_profile();

-- ------------------------------------------------------------------------------
-- Backfill dos usuários existentes
-- ------------------------------------------------------------------------------
insert into public.profiles (
  id, email, full_name, avatar_url, provider, email_verified, created_at, updated_at
)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name'),
  coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'),
  coalesce(nullif(u.raw_app_meta_data->>'provider', ''), 'email'),
  (u.email_confirmed_at is not null or coalesce(nullif(u.raw_app_meta_data->>'provider', ''), 'email') <> 'email'),
  coalesce(u.created_at, now()),
  now()
from auth.users u
where u.deleted_at is null
on conflict (id) do update
  set email = excluded.email,
      provider = excluded.provider,
      email_verified = excluded.email_verified,
      updated_at = now();
