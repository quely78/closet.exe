import { useState } from 'react'
import { Armario, Cabide, Camera } from '../components/Icones.tsx'
import { PecaDesenho } from '../components/PecaDesenho.tsx'
import { Tela } from '../components/Tela.tsx'
import type { Peca } from '../domain/pecas.ts'
import { useCloset } from '../hooks/useCloset.tsx'

const FILTROS: { chave: string; rotulo: string; passa: (p: Peca) => boolean }[] = [
  { chave: 'todas', rotulo: 'Todas', passa: () => true },
  { chave: 'cima', rotulo: 'Cima', passa: (p) => p.categoria === 'cima' },
  { chave: 'baixo', rotulo: 'Baixo', passa: (p) => p.categoria === 'baixo' },
  { chave: 'festa', rotulo: 'Festa', passa: (p) => p.ocasiao === 'festa' },
  { chave: 'estampa', rotulo: 'Estampadas', passa: (p) => p.estampada },
]

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function Closet() {
  const { pecas, excluirPeca } = useCloset()
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')

  const atual = FILTROS.find((f) => f.chave === filtro) ?? FILTROS[0]
  const termo = semAcento(busca.trim())
  const lista = pecas.filter((p) => atual.passa(p) && semAcento(p.nome).includes(termo))

  function aoExcluir(peca: Peca) {
    if (window.confirm(`Excluir "${peca.nome}" do closet?`)) excluirPeca(peca.id)
  }

  return (
    <Tela>
      <header className="flex items-center justify-between bg-vinho px-4 pt-3.5 pb-2.5 text-white">
        <h1 className="font-px text-[22px] font-semibold">meu_closet</h1>
        <a
          href="#/cadastro"
          aria-label="Cadastrar peça"
          className="bv flex size-11 items-center justify-center bg-janela"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 2v16M2 10h16" stroke="#2B2233" strokeWidth="3" />
          </svg>
        </a>
      </header>

      <div className="flex flex-col gap-2.5 px-4 pt-3 pb-1.5">
        <label className="af flex min-h-11 items-center gap-2 bg-white px-2.5">
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="8" cy="8" r="6" fill="none" stroke="#2B2233" strokeWidth="2" />
            <path d="M13 13l5 5" stroke="#2B2233" strokeWidth="2" />
          </svg>
          <span className="sr-only">Buscar peça</span>
          <input
            type="search"
            placeholder="Buscar peça"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[15px]"
          />
        </label>
        <div role="group" aria-label="Filtros" className="flex flex-wrap gap-1.5">
          {FILTROS.map((f) => (
            <button
              key={f.chave}
              type="button"
              className="chip"
              aria-pressed={f.chave === filtro}
              onClick={() => setFiltro(f.chave)}
            >
              {f.rotulo}
            </button>
          ))}
        </div>
        <p className="text-sm text-tinta-suave">
          {lista.length} {lista.length === 1 ? 'peça' : 'peças'} no closet
        </p>
      </div>

      <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-3">
        <ul className="grid grid-cols-2 gap-2.5 min-[560px]:grid-cols-3 min-[800px]:grid-cols-4">
          {lista.map((p) => (
            <li key={p.id} className="bv flex flex-col gap-1.5 bg-white p-2">
              <div className="af relative flex h-[84px] items-center justify-center bg-rosa-claro">
                <PecaDesenho peca={p} tamanho={64} />
                {p.estampada && (
                  <span className="absolute top-[3px] left-1 bg-white px-[3px] font-px text-[11px]">
                    estampa
                  </span>
                )}
              </div>
              <p className="text-sm leading-tight font-bold">{p.nome}</p>
              <div className="flex items-center gap-1.5 text-[13px] text-tinta-suave">
                <span
                  className="size-3 flex-none border border-tinta"
                  style={{ background: p.corHex }}
                />
                {p.corNome} · {p.ocasiao}
              </div>
              <div className="mt-auto flex gap-1.5">
                <a
                  href={`#/cadastro/${p.id}`}
                  className="btn min-h-8 flex-1 py-1.5 text-center text-[13px]"
                >
                  Editar
                </a>
                <button
                  type="button"
                  className="btn flex min-h-8 w-10 items-center justify-center"
                  aria-label={`Excluir ${p.nome}`}
                  onClick={() => aoExcluir(p)}
                >
                  <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                    <path
                      d="M4 6h12M8 6V3h4v3M5 6l1 12h8l1-12"
                      fill="none"
                      stroke="#2B2233"
                      strokeWidth="2"
                    />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
        {lista.length === 0 && (
          <p className="my-10 text-center font-px text-base">nenhuma peça aqui :(</p>
        )}
      </main>

      <nav aria-label="Navegação" className="bv grid grid-cols-3 bg-janela text-[13px]">
        <a href="#/provador" className="flex flex-col items-center gap-0.5 pt-2 pb-[18px]">
          <Cabide />
          Provador
        </a>
        <a
          href="#/closet"
          aria-current="page"
          className="flex flex-col items-center gap-0.5 bg-rosa-claro pt-2 pb-[18px] font-bold text-vinho"
        >
          <Armario cor="#A63D6E" />
          Closet
        </a>
        <a href="#/cadastro" className="flex flex-col items-center gap-0.5 pt-2 pb-[18px]">
          <Camera />
          Cadastrar
        </a>
      </nav>
    </Tela>
  )
}
