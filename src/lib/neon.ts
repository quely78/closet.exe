// Login e cadastro pelo Neon Auth. Só funciona com VITE_NEON_AUTH_URL preenchida
// no .env.local; sem ela, o app roda apenas com o closet de demonstração.
const url: string | undefined = import.meta.env.VITE_NEON_AUTH_URL

export const contaLigada = Boolean(url)

export const AVISO_SEM_CONTA =
  'As contas ainda não estão ligadas neste ambiente. Por enquanto, use o closet de demonstração.'

async function cliente() {
  if (!url) throw new Error(AVISO_SEM_CONTA)
  const { createAuthClient } = await import('@neon/neon-js/auth')
  return createAuthClient(url)
}

export async function entrar(email: string, senha: string): Promise<void> {
  const auth = await cliente()
  const { error } = await auth.signIn.email({ email, password: senha })
  if (error) throw new Error(error.message || 'Não foi possível entrar. Confira e-mail e senha.')
}

export async function criarConta(nome: string, email: string, senha: string): Promise<void> {
  const auth = await cliente()
  const { error } = await auth.signUp.email({ name: nome, email, password: senha })
  if (error) throw new Error(error.message || 'Não foi possível criar a conta.')
}
