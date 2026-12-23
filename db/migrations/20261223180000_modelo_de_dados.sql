-- migrate:up

-- Modelo de dados do closet.exe (seção 5 do diagrama), para o Neon.
-- 5 tabelas: profiles, pecas, looks, look_pecas e rotulos_combinacao (futuro).
-- Cada usuária só enxerga as próprias linhas (RLS); peças sem dona formam o closet demo.
--
-- Antes de rodar, ligue no painel do Neon a Data API com "Use Neon Auth".
-- É isso que cria os papéis authenticated/anonymous, a função auth.uid()
-- e a tabela de contas neon_auth."user".
do $$
begin
  if not exists (select from pg_roles where rolname = 'authenticated')
     or not exists (select from pg_roles where rolname = 'anonymous')
     or to_regprocedure('auth.uid()') is null
     or to_regclass('neon_auth."user"') is null then
    raise exception 'Ligue a Data API com Neon Auth no painel do Neon antes de rodar esta migration.';
  end if;
  if (select format_type(atttypid, atttypmod) from pg_attribute
      where attrelid = 'neon_auth."user"'::regclass and attname = 'id') <> 'uuid' then
    raise exception 'neon_auth."user".id não é uuid; ajuste o tipo de profiles.id e das colunas user_id.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tipos (enum)
-- ---------------------------------------------------------------------------
create type public.categoria_peca as enum ('cima', 'baixo', 'vestido', 'calcado');
create type public.ocasiao        as enum ('casual', 'trabalho', 'festa');
create type public.posicao_peca   as enum ('cima', 'baixo', 'corpo');
create type public.origem_look    as enum ('manual', 'sorteio', 'clima');

-- ---------------------------------------------------------------------------
-- profiles: uma linha por conta, com o mesmo id de neon_auth."user"
-- ---------------------------------------------------------------------------
create table public.profiles (
  id              uuid        primary key references neon_auth."user" (id) on delete cascade,
  nome            text        not null check (btrim(nome) <> ''),
  foto_corpo_path text,       -- opcional, arquivo privado (RF05)
  cidade          text,       -- opcional, para o clima (RF10)
  criado_em       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- pecas: as roupas. user_id vazio = peça do closet demo (RF08)
-- ---------------------------------------------------------------------------
create table public.pecas (
  id                  uuid        primary key default gen_random_uuid(),
  user_id             uuid        references public.profiles (id) on delete cascade,
  nome                text        not null check (btrim(nome) <> ''),
  categoria           public.categoria_peca not null,
  cor_hex             char(7)     not null check (cor_hex ~ '^#[0-9A-Fa-f]{6}$'), -- ex.: #F29BB8 (Color Thief)
  cor_nome            text        not null,                                       -- ex.: rosa
  matiz               smallint    not null check (matiz between 0 and 359),       -- círculo cromático
  neutra              boolean     not null default false,                         -- preto, branco, cinza, bege, jeans
  estampada           boolean     not null default false,
  ocasiao             public.ocasiao not null,
  foto_path           text        not null,  -- caminho do arquivo: user_id/arquivo
  foto_sem_fundo_path text,                  -- opcional (RF09)
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now()
);

create index pecas_user_id_idx on public.pecas (user_id);

create function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger pecas_atualizado_em
before update on public.pecas
for each row execute function public.tocar_atualizado_em();

-- ---------------------------------------------------------------------------
-- looks: combinações salvas (RF06)
-- ---------------------------------------------------------------------------
create table public.looks (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        not null references public.profiles (id) on delete cascade,
  nome          text,                                   -- opcional
  favorito      boolean     not null default false,     -- RF06
  combina       boolean     not null,                   -- resultado das regras (RF04)
  motivo        text        not null,                   -- texto do veredito
  origem        public.origem_look not null default 'manual',
  temperatura_c numeric(4,1),                           -- se veio do clima (RF10)
  criado_em     timestamptz not null default now()
);

create index looks_user_id_idx on public.looks (user_id);

-- ---------------------------------------------------------------------------
-- look_pecas: quais peças formam cada look
-- ---------------------------------------------------------------------------
create table public.look_pecas (
  look_id uuid not null references public.looks (id) on delete cascade,
  peca_id uuid not null references public.pecas (id) on delete cascade, -- apagar a peça apaga a ligação
  posicao public.posicao_peca not null,
  primary key (look_id, peca_id),
  unique (look_id, posicao) -- uma peça por posição da boneca
);

create index look_pecas_peca_id_idx on public.look_pecas (peca_id);

-- ---------------------------------------------------------------------------
-- rotulos_combinacao (futuro): pares rotulados pela dona, para treinar o modelo
-- ---------------------------------------------------------------------------
create table public.rotulos_combinacao (
  id        uuid        primary key default gen_random_uuid(),
  user_id   uuid        not null references public.profiles (id) on delete cascade,
  peca_a_id uuid        not null references public.pecas (id) on delete cascade,
  peca_b_id uuid        not null references public.pecas (id) on delete cascade,
  combina   boolean     not null, -- rótulo dado pela dona
  criado_em timestamptz not null default now(),
  check (peca_a_id <> peca_b_id)
);

create index rotulos_combinacao_user_id_idx   on public.rotulos_combinacao (user_id);
create index rotulos_combinacao_peca_a_id_idx on public.rotulos_combinacao (peca_a_id);
create index rotulos_combinacao_peca_b_id_idx on public.rotulos_combinacao (peca_b_id);

-- ---------------------------------------------------------------------------
-- Permissões: visitante (anonymous) só lê pecas (o RLS deixa passar só as do demo)
-- ---------------------------------------------------------------------------
grant usage on schema public to anonymous, authenticated;

revoke all on public.profiles, public.pecas, public.looks, public.look_pecas, public.rotulos_combinacao
  from anonymous, authenticated;

grant select on public.pecas to anonymous;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.pecas, public.looks, public.look_pecas, public.rotulos_combinacao
  to authenticated;

-- ---------------------------------------------------------------------------
-- Regras de acesso (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.pecas              enable row level security;
alter table public.looks              enable row level security;
alter table public.look_pecas         enable row level security;
alter table public.rotulos_combinacao enable row level security;

-- profiles: cada usuária cria, lê e altera só o próprio.
-- O Neon não deixa pôr trigger em neon_auth, então é o app que cria o profile
-- logo depois do cadastro.
create policy "profiles: criar o proprio" on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy "profiles: ler o proprio" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: alterar o proprio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- pecas: todos leem o closet demo (user_id vazio); a dona lê e altera as suas.
-- Ninguém altera as peças do demo pelo app.
create policy "pecas: ler o demo" on public.pecas
  for select to anonymous, authenticated
  using (user_id is null);

create policy "pecas: ler as proprias" on public.pecas
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "pecas: cadastrar as proprias" on public.pecas
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "pecas: alterar as proprias" on public.pecas
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "pecas: apagar as proprias" on public.pecas
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- looks: só a dona
create policy "looks: ler os proprios" on public.looks
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "looks: salvar os proprios" on public.looks
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "looks: alterar os proprios" on public.looks
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "looks: apagar os proprios" on public.looks
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- look_pecas: segue o look. Só dá para ligar peças que a usuária enxerga
-- (as próprias ou as do demo).
create policy "look_pecas: ler dos proprios looks" on public.look_pecas
  for select to authenticated
  using (exists (
    select 1 from public.looks l
    where l.id = look_id and l.user_id = (select auth.uid())
  ));

create policy "look_pecas: ligar nos proprios looks" on public.look_pecas
  for insert to authenticated
  with check (
    exists (
      select 1 from public.looks l
      where l.id = look_id and l.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.pecas p
      where p.id = peca_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
  );

create policy "look_pecas: alterar dos proprios looks" on public.look_pecas
  for update to authenticated
  using (exists (
    select 1 from public.looks l
    where l.id = look_id and l.user_id = (select auth.uid())
  ))
  with check (
    exists (
      select 1 from public.looks l
      where l.id = look_id and l.user_id = (select auth.uid())
    )
    and exists (
      select 1 from public.pecas p
      where p.id = peca_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
  );

create policy "look_pecas: apagar dos proprios looks" on public.look_pecas
  for delete to authenticated
  using (exists (
    select 1 from public.looks l
    where l.id = look_id and l.user_id = (select auth.uid())
  ));

-- rotulos_combinacao: só a dona, e só entre peças que ela enxerga
create policy "rotulos: ler os proprios" on public.rotulos_combinacao
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "rotulos: criar os proprios" on public.rotulos_combinacao
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.pecas p
      where p.id = peca_a_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
    and exists (
      select 1 from public.pecas p
      where p.id = peca_b_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
  );

create policy "rotulos: alterar os proprios" on public.rotulos_combinacao
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.pecas p
      where p.id = peca_a_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
    and exists (
      select 1 from public.pecas p
      where p.id = peca_b_id and (p.user_id = (select auth.uid()) or p.user_id is null)
    )
  );

create policy "rotulos: apagar os proprios" on public.rotulos_combinacao
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- migrate:down

drop table public.rotulos_combinacao, public.look_pecas, public.looks, public.pecas, public.profiles;
drop function public.tocar_atualizado_em();
drop type public.origem_look, public.posicao_peca, public.ocasiao, public.categoria_peca;
