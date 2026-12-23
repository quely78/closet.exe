import { useState } from 'react'
import type { FormEvent } from 'react'
import { Armario, Cabide } from '../components/Icones.tsx'
import { useCloset } from '../hooks/useCloset.tsx'
import { ir } from '../hooks/useRota.ts'
import { AVISO_SEM_CONTA, contaLigada, entrar } from '../lib/neon.ts'

export function Inicio() {
  const { pecas } = useCloset()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function aoEntrar(evento: FormEvent) {
    evento.preventDefault()
    if (!contaLigada) {
      setErro(AVISO_SEM_CONTA)
      return
    }
    setErro('')
    setEnviando(true)
    try {
      await entrar(email, senha)
      ir('/closet')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível entrar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[390px] flex-col gap-5 px-5 pt-14 pb-6">
      <div className="flex flex-col items-center gap-2.5 text-center">
        <Cabide tamanho={84} cor="#A63D6E" traco={1.8} />
        <h1 className="font-px text-[40px] leading-none font-bold text-vinho">closet.exe</h1>
        <p className="text-[17px] leading-snug">
          Monte o look na tela antes de abrir o guarda-roupa.
        </p>
      </div>

      <div className="bv bg-janela shadow-[5px_5px_0_var(--color-sombra)]">
        <div className="bg-vinho px-2 py-[5px] font-px text-[15px] text-white">entrar.exe</div>
        <form onSubmit={aoEntrar} className="flex flex-col gap-3 p-4">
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
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </label>
          {erro && (
            <p role="alert" className="af bg-white p-2 text-sm text-aviso">
              {erro}
            </p>
          )}
          <button type="submit" className="btn-primario" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
          <p className="text-center text-[15px]">
            Primeira vez?{' '}
            <a href="#/conta" className="font-bold underline">
              Criar conta
            </a>
          </p>
        </form>
      </div>

      <div className="flex items-center gap-2.5" aria-hidden="true">
        <span className="h-0.5 flex-1 bg-sombra" />
        <span className="font-px text-[15px]">ou</span>
        <span className="h-0.5 flex-1 bg-sombra" />
      </div>

      <a href="#/provador" className="bv flex items-center gap-3 bg-janela p-3.5">
        <Armario tamanho={34} fundo="#FBE3EC" />
        <span className="flex flex-col gap-0.5">
          <span className="text-base font-bold">Abrir closet de demonstração</span>
          <span className="text-sm text-tinta-suave">
            {pecas.length} {pecas.length === 1 ? 'peça' : 'peças'} de exemplo, sem criar conta
          </span>
        </span>
      </a>

      <div className="mt-auto flex flex-col gap-1.5" aria-hidden="true">
        <div className="af flex h-4 gap-0.5 bg-white p-0.5">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className="w-3.5 bg-vinho" />
          ))}
        </div>
        <span className="text-center font-px text-sm">carregando cabides...</span>
      </div>
    </main>
  )
}
