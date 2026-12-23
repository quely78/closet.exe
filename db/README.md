# db

Banco do closet.exe no [Neon](https://neon.com): 5 tabelas, com RLS para cada usuária
só enxergar as próprias linhas. O app fala com o banco direto do navegador pela Data API.

## Subir o banco no Neon

1. Crie o projeto no Neon (Postgres 17).
2. No painel, em **Postgres database > Data API**, ligue a Data API com **Use Neon Auth**.
   É isso que cria os papéis `authenticated` e `anonymous`, a função `auth.uid()` e a
   tabela de contas `neon_auth."user"`. A migration para com um aviso se faltar.
   Não precisa marcar "Grant public schema access": a migration já dá as permissões.
3. Copie `.env.example` para `.env.local` e preencha `DATABASE_URL` com a string de
   conexão (botão **Connect**).
4. Rode `npm run db:migrate`.

Nova migration: crie `db/migrations/<AAAAMMDDHHMMSS>_<nome>.sql` com os blocos
`-- migrate:up` e `-- migrate:down` ([dbmate](https://github.com/amacneil/dbmate)).

## Testar

`npm run db:test` sobe um Postgres descartável no Docker, imita as partes do Neon
(`tests/neon_stub.sql`), roda as migrations e os testes pgTAP. Não toca no Neon.

## O que o app precisa fazer

- **Profile**: o Neon não deixa pôr trigger na tabela de contas, então logo depois do
  cadastro o app insere a linha em `profiles` (`id` = id da conta, `nome`).
- **Visitante**: para ler o closet demo pelo banco, o cliente precisa de
  `allowAnonymous: true`; sem token nenhum a Data API responde 401.
- **Fotos**: o banco guarda só o caminho (`foto_path`, `foto_sem_fundo_path`,
  `foto_corpo_path`). Onde os arquivos ficam ainda está em aberto.
