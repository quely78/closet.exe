-- Só para o teste local: imita o que o Neon cria ao ligar a Data API com Neon Auth.
-- Nunca rode isto no Neon.
do $$
begin
  if not exists (select from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select from pg_roles where rolname = 'anonymous') then
    create role anonymous nologin;
  end if;
end;
$$;

-- para os testes poderem usar "set role"
grant authenticated, anonymous to current_user;

create schema auth;

create function auth.uid() returns uuid
language sql stable
as $$
  select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
$$;

grant usage on schema auth to authenticated, anonymous;

create schema neon_auth;

create table neon_auth."user" (
  id              uuid        primary key default gen_random_uuid(),
  name            text        not null,
  email           text        not null unique,
  "emailVerified" boolean     not null default false,
  "createdAt"     timestamptz not null default now()
);

create schema if not exists extensions;
create extension if not exists pgtap with schema extensions;
grant usage on schema extensions to authenticated, anonymous;
