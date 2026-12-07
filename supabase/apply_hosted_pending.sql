-- ==============================================================================
-- APLICAR NO PROJETO HOSPEDADO (ftywkjwvtwnjmnmnfdln)
--
-- Cole este arquivo inteiro no Supabase Dashboard > SQL Editor > New query > Run.
--
-- O que ele faz:
--   1. Exige confirmacao real de e-mail no cadastro por senha (remove a
--      autoconfirmacao). Contas OAuth (Google) ja entram verificadas.
--   2. Cria/atualiza public.profiles com RLS.
--   3. Cria o super admin (master): tabela master_admins, is_master(),
--      bypass de RLS para o master, RPCs do painel e vinculo automatico da
--      conta sauloelicio554@gmail.com (somente apos email_confirmed_at).
--
-- E seguro rodar mais de uma vez (idempotente).
-- ==============================================================================

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- FONTE: supabase/migrations/20261112130000_master_admin.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- ==============================================================================
-- MASTER / SUPER ADMIN
--
-- Adiciona uma camada de super administrador da plataforma, independente dos
-- donos de cada tenant.
--
--   * public.master_admins guarda quem é master.
--   * public.is_master() responde se o usuário logado é master.
--   * is_tenant_member(), tenant_has_access() e has_role() passam a liberar
--     o master para todos os tenants, sem afetar o isolamento entre contas
--     normais (RLS continua valendo para todo mundo que não é master).
--   * RPCs SECURITY DEFINER permitem listar/gerenciar contas e assinaturas
--     sem ampliar grants perigosos para usuários comuns.
--
-- Idempotente: pode ser aplicada mais de uma vez.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Tabela de masters
-- ------------------------------------------------------------------------------
create table if not exists public.master_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now()
);

alter table public.master_admins enable row level security;

grant select on public.master_admins to authenticated;
grant all on public.master_admins to service_role;

drop policy if exists master_read_self on public.master_admins;
create policy master_read_self on public.master_admins
  for select to authenticated
  using (user_id = auth.uid());

-- ------------------------------------------------------------------------------
-- 2. is_master()
-- ------------------------------------------------------------------------------
create or replace function public.is_master()
returns boolean
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select exists (
    select 1 from public.master_admins where user_id = auth.uid()
  );
$$;

comment on function public.is_master() is
  'Verdadeiro quando o usuário logado está em public.master_admins (super admin da plataforma).';

revoke all on function public.is_master() from public, anon;
grant execute on function public.is_master() to authenticated;

-- ------------------------------------------------------------------------------
-- 3. Bypass de isolamento para o master
-- ------------------------------------------------------------------------------
create or replace function public.is_tenant_member(_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
  select public.is_master()
      or exists (
        select 1 from public.tenant_members
        where tenant_id = _tenant_id and user_id = auth.uid()
      );
$$;

create or replace function public.tenant_has_access(_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, pg_temp
as $$
  select public.is_master()
      or exists (
        select 1
        from public.tenants
        where id = _tenant_id
          and (
            subscription_status = 'active'
            or (subscription_status = 'trial' and trial_ends_at > statement_timestamp())
          )
      );
$$;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select (public.is_master() and _user_id = auth.uid())
      or exists (
        select 1 from public.user_roles
        where user_id = _user_id and role = _role
      );
$$;

-- ------------------------------------------------------------------------------
-- 4. Grants e policies extras para o master enxergar/gerenciar tudo
-- ------------------------------------------------------------------------------

-- Master lê todos os vínculos (necessário para listar donos no painel).
drop policy if exists master_read_tenant_members on public.tenant_members;
create policy master_read_tenant_members on public.tenant_members
  for select to authenticated
  using (public.is_master());

-- Master pode transferir/adicionar/remover vínculos de dono.
grant insert, update, delete on public.tenant_members to authenticated;

drop policy if exists master_manage_tenant_members on public.tenant_members;
create policy master_manage_tenant_members on public.tenant_members
  for all to authenticated
  using (public.is_master())
  with check (public.is_master());

-- Master lê todas as roles.
drop policy if exists master_read_user_roles on public.user_roles;
create policy master_read_user_roles on public.user_roles
  for select to authenticated
  using (public.is_master());

-- Master gerencia agendamentos de qualquer conta (inclusive editar/cancelar).
grant insert, update, delete on public.tenant_appointments to authenticated;

drop policy if exists master_manage_tenant_appointments on public.tenant_appointments;
create policy master_manage_tenant_appointments on public.tenant_appointments
  for all to authenticated
  using (public.is_master())
  with check (public.is_master());

-- Master gerencia a base de clientes de qualquer conta.
grant insert, delete on public.tenant_clients to authenticated;

drop policy if exists master_manage_tenant_clients on public.tenant_clients;
create policy master_manage_tenant_clients on public.tenant_clients
  for all to authenticated
  using (public.is_master())
  with check (public.is_master());

-- ------------------------------------------------------------------------------
-- 5. RPCs do painel master
-- ------------------------------------------------------------------------------

-- Lista todas as contas com métricas agregadas.
create or replace function public.master_list_accounts()
returns table (
  tenant_id uuid,
  name text,
  slug text,
  segment text,
  plan text,
  subscription_status text,
  trial_ends_at timestamptz,
  created_at timestamptz,
  owner_email text,
  owner_name text,
  services_count bigint,
  professionals_count bigint,
  appointments_count bigint,
  clients_count bigint,
  revenue_total numeric
)
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select
    t.id,
    t.name,
    t.slug,
    t.segment,
    t.plan,
    t.subscription_status,
    t.trial_ends_at,
    t.created_at,
    (
      select u.email::text
      from public.tenant_members m
      join auth.users u on u.id = m.user_id
      where m.tenant_id = t.id and m.role = 'owner'
      order by m.created_at
      limit 1
    ),
    (
      select coalesce(
        u.raw_user_meta_data->>'full_name',
        u.raw_user_meta_data->>'name',
        u.email::text
      )
      from public.tenant_members m
      join auth.users u on u.id = m.user_id
      where m.tenant_id = t.id and m.role = 'owner'
      order by m.created_at
      limit 1
    ),
    (select count(*) from public.tenant_services s where s.tenant_id = t.id),
    (select count(*) from public.tenant_professionals p where p.tenant_id = t.id),
    (select count(*) from public.tenant_appointments a where a.tenant_id = t.id),
    (select count(*) from public.tenant_clients c where c.tenant_id = t.id),
    (
      select coalesce(sum(a.price), 0)
      from public.tenant_appointments a
      where a.tenant_id = t.id and a.status <> 'cancelled'
    )
  from public.tenants t
  where public.is_master()
  order by t.created_at desc;
$$;

comment on function public.master_list_accounts() is
  'Painel master: todas as contas com dono e métricas. Retorna vazio para quem não é master.';

revoke all on function public.master_list_accounts() from public, anon;
grant execute on function public.master_list_accounts() to authenticated;

-- Lista usuários da plataforma.
create or replace function public.master_list_users()
returns table (
  user_id uuid,
  email text,
  full_name text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  is_master boolean,
  tenant_count bigint
)
language sql
stable
security definer
set search_path = public, pg_catalog
as $$
  select
    u.id,
    u.email::text,
    coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name', u.email::text),
    u.created_at,
    u.last_sign_in_at,
    exists (select 1 from public.master_admins ma where ma.user_id = u.id),
    (select count(*) from public.tenant_members m where m.user_id = u.id and m.role = 'owner')
  from auth.users u
  where public.is_master() and u.deleted_at is null
  order by u.created_at desc;
$$;

revoke all on function public.master_list_users() from public, anon;
grant execute on function public.master_list_users() to authenticated;

-- Altera plano/status/teste de uma conta.
create or replace function public.master_set_subscription(
  _tenant_id uuid,
  _plan text,
  _status text,
  _trial_ends_at timestamptz default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  if not public.is_master() then
    raise exception 'not_master' using errcode = '42501';
  end if;
  if _plan not in ('trial', 'basic', 'pro', 'enterprise') then
    raise exception 'invalid_plan';
  end if;
  if _status not in ('trial', 'active', 'expired', 'past_due', 'canceled') then
    raise exception 'invalid_status';
  end if;

  update public.tenants
     set plan = _plan,
         subscription_status = _status,
         trial_ends_at = coalesce(_trial_ends_at, trial_ends_at),
         updated_at = now()
   where id = _tenant_id;

  if not found then
    raise exception 'tenant_not_found';
  end if;
end;
$$;

revoke all on function public.master_set_subscription(uuid, text, text, timestamptz) from public, anon;
grant execute on function public.master_set_subscription(uuid, text, text, timestamptz) to authenticated;

-- Transfere a posse de uma conta para outro e-mail já cadastrado.
create or replace function public.master_set_tenant_owner(_tenant_id uuid, _email text)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
declare
  v_user_id uuid;
begin
  if not public.is_master() then
    raise exception 'not_master' using errcode = '42501';
  end if;
  if not exists (select 1 from public.tenants where id = _tenant_id) then
    raise exception 'tenant_not_found';
  end if;

  select id into v_user_id
    from auth.users
   where lower(email) = lower(trim(_email)) and deleted_at is null
   limit 1;

  if v_user_id is null then
    raise exception 'user_not_found';
  end if;

  update public.tenant_members
     set role = 'manager'
   where tenant_id = _tenant_id and user_id <> v_user_id and role = 'owner';

  insert into public.tenant_members (tenant_id, user_id, role)
  values (_tenant_id, v_user_id, 'owner')
  on conflict (tenant_id, user_id) do update set role = 'owner';
end;
$$;

revoke all on function public.master_set_tenant_owner(uuid, text) from public, anon;
grant execute on function public.master_set_tenant_owner(uuid, text) to authenticated;

-- Exclui uma conta e todos os dados vinculados (cascata).
create or replace function public.master_delete_tenant(_tenant_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  if not public.is_master() then
    raise exception 'not_master' using errcode = '42501';
  end if;

  delete from public.tenants where id = _tenant_id;

  if not found then
    raise exception 'tenant_not_found';
  end if;
end;
$$;

revoke all on function public.master_delete_tenant(uuid) from public, anon;
grant execute on function public.master_delete_tenant(uuid) to authenticated;

-- Concede/revoga o papel de master (nunca deixa a plataforma sem master).
create or replace function public.master_set_master(_user_id uuid, _enabled boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  if not public.is_master() then
    raise exception 'not_master' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users where id = _user_id and deleted_at is null) then
    raise exception 'user_not_found';
  end if;

  if _enabled then
    insert into public.master_admins (user_id) values (_user_id)
    on conflict (user_id) do nothing;

    insert into public.user_roles (user_id, role) values (_user_id, 'admin')
    on conflict (user_id, role) do nothing;
  else
    if (select count(*) from public.master_admins) <= 1
       and exists (select 1 from public.master_admins where user_id = _user_id) then
      raise exception 'last_master';
    end if;

    delete from public.master_admins where user_id = _user_id;
  end if;
end;
$$;

revoke all on function public.master_set_master(uuid, boolean) from public, anon;
grant execute on function public.master_set_master(uuid, boolean) to authenticated;

-- ------------------------------------------------------------------------------
-- 6. Vínculo automático da conta master
-- ------------------------------------------------------------------------------

-- Ao criar a conta master (inclusive em um projeto novo), já entra em
-- master_admins e user_roles.
create or replace function public.register_master_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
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
  'Garante que a conta master da plataforma receba o papel de super admin automaticamente.';

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant execute on function public.register_master_user() to supabase_auth_admin;
  end if;
end;
$$;

drop trigger if exists on_auth_user_created_master on auth.users;
create trigger on_auth_user_created_master
  after insert on auth.users
  for each row
  execute function public.register_master_user();

-- Aplica o papel master à conta que já existe hoje.
do $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
    from auth.users
   where lower(email) = 'sauloelicio554@gmail.com'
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

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- FONTE: supabase/migrations/20261206120000_profiles.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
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

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- FONTE: supabase/migrations/20261206120100_require_email_confirmation.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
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
