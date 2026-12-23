// Testa o banco num Postgres local descartável (Docker), sem tocar no Neon:
// sobe o container, imita o Neon (neon_stub.sql), roda as migrations e os testes pgTAP.
import { execFileSync, spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const aqui = dirname(fileURLToPath(import.meta.url))
const raiz = join(aqui, '..', '..')
const NOME = 'closet-exe-db-test'
const PORTA = '54339'
const IMAGEM = 'public.ecr.aws/supabase/postgres:17.12.0.009' // Postgres 17 com pgTAP
const BANCO = 'closet_test'
const URL = `postgres://postgres:postgres@127.0.0.1:${PORTA}/${BANCO}?sslmode=disable`

const docker = (args, opts = {}) => execFileSync('docker', args, { encoding: 'utf8', ...opts })
const psql = (banco, sql) =>
  spawnSync(
    'docker',
    // Por TCP: durante a inicialização o Postgres só atende pelo socket e ainda reinicia.
    ['exec', '-i', '-e', 'PGPASSWORD=postgres', NOME, 'psql', '-h', '127.0.0.1', '-U', 'postgres', '-d', banco, '-v', 'ON_ERROR_STOP=1', '-qAt'],
    { input: sql, encoding: 'utf8' },
  )
const parar = () => spawnSync('docker', ['rm', '-f', NOME], { stdio: 'ignore' })

let falhou = false
parar()
try {
  docker(['run', '-d', '--name', NOME, '-e', 'POSTGRES_PASSWORD=postgres', '-p', `${PORTA}:5432`, IMAGEM])

  let pronto = false
  for (let i = 0; i < 60 && !pronto; i++) {
    pronto = psql('postgres', 'select 1').status === 0
    if (!pronto) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000)
  }
  if (!pronto) throw new Error('O Postgres local não subiu.')

  const ok = (r, etapa) => {
    if (r.status !== 0) throw new Error(`${etapa}:\n${r.stdout}${r.stderr}`)
    return r
  }
  ok(psql('postgres', `create database ${BANCO}`), 'criar banco')
  ok(psql(BANCO, readFileSync(join(aqui, 'neon_stub.sql'), 'utf8')), 'neon_stub.sql')

  const dbmate = join(raiz, 'node_modules', 'dbmate', 'dist', 'cli.js')
  execFileSync(
    process.execPath,
    [dbmate, '--url', URL, '--migrations-dir', join(raiz, 'db', 'migrations'), '--migrations-table', 'dbmate.schema_migrations', '--no-dump-schema', 'up'],
    { stdio: 'inherit' },
  )

  for (const arquivo of readdirSync(aqui).filter((f) => f.endsWith('.test.sql')).sort()) {
    const r = psql(BANCO, readFileSync(join(aqui, arquivo), 'utf8'))
    const saida = r.stdout + r.stderr
    const ruim = r.status !== 0 || /^not ok|^# Looks like/m.test(saida)
    const passou = (saida.match(/^ok /gm) ?? []).length
    console.log(`${ruim ? 'FALHOU' : 'ok'}  ${arquivo} (${passou} testes passaram)`)
    if (ruim) {
      console.log(saida)
      falhou = true
    }
  }
} catch (e) {
  console.error(e.message)
  falhou = true
} finally {
  parar()
}
process.exit(falhou ? 1 : 0)
