-- Regras de acesso: cada usuária só enxerga as próprias linhas; o demo é de todos.
begin;
set local search_path = public, extensions;

select plan(19);

-- Duas contas e uma peça do closet demo
insert into neon_auth."user" (id, name, email) values
  ('00000000-0000-0000-0000-00000000000a', 'Ana', 'ana@teste.dev'),
  ('00000000-0000-0000-0000-00000000000b', 'Bia', 'bia@teste.dev');

-- Cada uma cria o próprio profile depois do cadastro (é o app que faz isso)
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select lives_ok(
  $$insert into public.profiles (id, nome) values ('00000000-0000-0000-0000-00000000000b', 'Bia')$$,
  'Bia cria o próprio profile');
select throws_ok(
  $$insert into public.profiles (id, nome) values ('00000000-0000-0000-0000-00000000000a', 'Ana falsa')$$,
  '42501', null, 'Bia não cria profile em nome da Ana');
reset role;
insert into public.profiles (id, nome) values ('00000000-0000-0000-0000-00000000000a', 'Ana');

insert into public.pecas (id, user_id, nome, categoria, cor_hex, cor_nome, matiz, neutra, ocasiao, foto_path) values
  ('10000000-0000-0000-0000-000000000001', null, 'Camiseta demo', 'cima', '#FFFFFF', 'branco', 0, true, 'casual', 'demo/camiseta.png'),
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'Blusa da Ana', 'cima', '#F29BB8', 'rosa', 340, false, 'casual', '00000000-0000-0000-0000-00000000000a/blusa.png'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'Saia da Bia', 'baixo', '#000000', 'preto', 0, true, 'festa', '00000000-0000-0000-0000-00000000000b/saia.png');

insert into public.looks (id, user_id, combina, motivo) values
  ('20000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', true, 'Cores neutras');
insert into public.look_pecas (look_id, peca_id, posicao) values
  ('20000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000b', 'baixo');

-- Restrições da tabela
select throws_ok(
  $$insert into public.pecas (nome, categoria, cor_hex, cor_nome, matiz, ocasiao, foto_path)
    values ('x', 'cima', 'F29BB8', 'rosa', 340, 'casual', 'x.png')$$,
  '23514', null, 'cor_hex precisa ser #RRGGBB');
select throws_ok(
  $$insert into public.pecas (nome, categoria, cor_hex, cor_nome, matiz, ocasiao, foto_path)
    values ('x', 'cima', '#F29BB8', 'rosa', 360, 'casual', 'x.png')$$,
  '23514', null, 'matiz vai de 0 a 359');

-- Visitante: só o demo, sem escrever
set local role anonymous;
select is((select count(*) from public.pecas), 1::bigint, 'visitante vê só o closet demo');
select throws_ok('select * from public.looks', '42501', null, 'visitante não lê looks');
select throws_ok(
  $$insert into public.pecas (nome, categoria, cor_hex, cor_nome, matiz, ocasiao, foto_path)
    values ('x', 'cima', '#F29BB8', 'rosa', 340, 'casual', 'x.png')$$,
  '42501', null, 'visitante não cadastra peça');
reset role;

-- Ana
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select is((select count(*) from public.pecas), 2::bigint, 'Ana vê as dela e o demo, não as da Bia');
select is((select count(*) from public.profiles), 1::bigint, 'Ana vê só o próprio profile');
select is((select count(*) from public.looks), 0::bigint, 'Ana não vê os looks da Bia');
select is((select count(*) from public.look_pecas), 0::bigint, 'Ana não vê as peças dos looks da Bia');

select throws_ok(
  $$insert into public.pecas (user_id, nome, categoria, cor_hex, cor_nome, matiz, ocasiao, foto_path)
    values ('00000000-0000-0000-0000-00000000000b', 'x', 'cima', '#F29BB8', 'rosa', 340, 'casual', 'x.png')$$,
  '42501', null, 'Ana não cadastra peça em nome da Bia');
select throws_ok(
  $$insert into public.pecas (nome, categoria, cor_hex, cor_nome, matiz, ocasiao, foto_path)
    values ('x', 'cima', '#F29BB8', 'rosa', 340, 'casual', 'x.png')$$,
  '42501', null, 'Ana não cadastra peça no demo');

update public.pecas set nome = 'invadida' where id <> '10000000-0000-0000-0000-00000000000a';
delete from public.pecas where id <> '10000000-0000-0000-0000-00000000000a';

insert into public.looks (id, user_id, combina, motivo) values
  ('20000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', true, 'Neutra com cor');
select lives_ok(
  $$insert into public.look_pecas (look_id, peca_id, posicao) values
    ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'cima')$$,
  'Ana liga uma peça dela no look dela');
select throws_ok(
  $$insert into public.look_pecas (look_id, peca_id, posicao) values
    ('20000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000b', 'baixo')$$,
  '42501', null, 'Ana não usa peça da Bia no look');
select throws_ok(
  $$insert into public.look_pecas (look_id, peca_id, posicao) values
    ('20000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000a', 'cima')$$,
  '42501', null, 'Ana não mexe no look da Bia');

reset role;

select is(
  (select count(*) from public.pecas where nome <> 'invadida'), 3::bigint,
  'update e delete da Ana não tocaram no demo nem nas peças da Bia');

-- Apagar a conta apaga tudo dela
delete from neon_auth."user" where id = '00000000-0000-0000-0000-00000000000b';
select is(
  (select count(*) from public.pecas where user_id is not null), 1::bigint,
  'apagar a conta apaga profile, peças e looks dela');

-- Apagar a peça apaga as ligações dela
delete from public.pecas where id = '10000000-0000-0000-0000-00000000000a';
select is(
  (select count(*) from public.look_pecas where look_id = '20000000-0000-0000-0000-00000000000a'),
  0::bigint, 'apagar a peça apaga as ligações em look_pecas');

select * from finish();
rollback;
