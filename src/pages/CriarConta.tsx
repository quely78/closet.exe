import { useState } from 'react'
import type { FormEvent } from 'react'
import { Cabide, Voltar } from '../components/Icones.tsx'
import { ir } from '../hooks/useRota.ts'
import { AVISO_SEM_CONTA, contaLigada, criarConta } from '../lib/neon.ts'

export function CriarConta() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function aoCriar(evento: FormEvent) {
    evento.preventDefault()
    if (senha !== confirmacao) {
      setErro('As duas senhas não são iguais.')
      return
    }
    if (!contaLigada) {
      setErro(AVISO_SEM_CONTA)
      return
    }
    setErro('')
    setEnviando(true)
    try {
      await criarConta(nome.trim(), email, senha)
      ir('/closet')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível criar a conta.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[390px] flex-col gap-4 px-5 pt-8 pb-6">
      <div className="flex items-center gap-2.5">
        <a
          href="#/"
          aria-label="Voltar"
          className="bv flex size-10 items-center justify-center bg-janela"
        >
          <Voltar />
        </a>
        <Cabide tamanho={36} cor="#A63D6E" traco={1.8} />
        <span className="font-px text-[22px] font-bold text-vinho">closet.exe</span>
      </div>

      <div className="bv bg-janela shadow-[5px_5px_0_var(--color-sombra)]">
        <div className="bg-vinho px-2 py-[5px] font-px text-[15px] text-white">criar_conta.exe</div>
        <form onSubmit={aoCriar} className="flex flex-col gap-[11px] px-4 pt-3.5 pb-4">
          <h1 className="text-xl font-bold">Crie seu closet</h1>
          <label className="rotulo">
            Nome
            <input
              className="campo"
              type="text"
              required
              autoComplete="name"
              placeholder="Como quer ser chamada"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </label>
          <label className="rotulo">
            E-mail
            <input
              className="campo"
              type="email"
              required
              autoComplete="email"
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="rotulo">
            Senha
            <input
              className="campo"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
            <span className="text-[13px] font-normal text-tinta-suave">Pelo menos 8 caracteres</span>
          </label>
          <label className="rotulo">
            Confirmar senha
            <input
              className="campo"
              type="password"
              required
              autoComplete="new-password"
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
            />
          </label>

          <div className="af flex items-center gap-2.5 bg-white p-2.5">
            <div className="flex h-[60px] w-11 flex-none items-center justify-center border-2 border-dashed border-vinho bg-rosa-claro">
              <svg width="22" height="34" viewBox="0 0 22 34" aria-hidden="true">
                <circle cx="11" cy="6" r="4.5" fill="none" stroke="#A63D6E" strokeWidth="2" />
                <path d="M4 32V18q0-6 7-6t7 6v14" fill="none" stroke="#A63D6E" strokeWidth="2" />
              </svg>
            </div>
            <div className="flex flex-col gap-[3px] text-sm">
              <strong>Foto de corpo inteiro</strong>
              <span className="leading-tight text-tinta-suave">
                Usada só no seu provador. Você adiciona depois.
              </span>
            </div>
          </div>

          <label className="flex min-h-8 items-center gap-2.5 text-sm">
            <input type="checkbox" required className="size-5 accent-vinho" />
            Li e aceito os termos e a privacidade
          </label>
          {erro && (
            <p role="alert" className="af bg-white p-2 text-sm text-aviso">
              {erro}
            </p>
          )}
          <button type="submit" className="btn-primario" disabled={enviando}>
            {enviando ? 'Criando...' : 'Criar conta'}
          </button>
        </form>
      </div>

      <p className="text-center text-[15px]">
        Já tem conta?{' '}
        <a href="#/" className="font-bold underline">
          Entrar
        </a>
      </p>
    </main>
  )
}
