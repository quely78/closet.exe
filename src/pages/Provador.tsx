import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  Alerta,
  Armario,
  Cabide,
  Camera,
  Certo,
  Pessoa,
  Coracao,
  Seta,
  Sol,
  Sortear,
} from '../components/Icones.tsx'
import { Modelo } from '../components/Modelo.tsx'
import { PecaDesenho } from '../components/PecaDesenho.tsx'
import { avaliar } from '../domain/combinacao.ts'
import type { Veredito } from '../domain/combinacao.ts'
import type { Look, Peca } from '../domain/pecas.ts'
import { useCloset } from '../hooks/useCloset.tsx'
import type { FotoCorpo } from '../hooks/useCloset.tsx'
import { useTelaLarga } from '../hooks/useTelaLarga.ts'
import { lerFotoCorpo } from '../lib/foto.ts'
import { detectarPose } from '../lib/pose.ts'

// O clima ainda é fixo, de demonstração.
const CLIMA = { cidade: 'Manaus', graus: 31 }

/** No calor: um look que combina, de preferência casual e com peça de baixo leve. */
function lookParaCalor(cimas: Peca[], baixos: Peca[], atual: Look): Look | undefined {
  const leves = ['short', 'saia', 'midi']
  const opcoes = cimas
    .flatMap((c) => baixos.map((b) => ({ c, b })))
    .filter(({ c, b }) => avaliar(c, b).combina)
    .filter(({ c, b }) => c.id !== atual.cimaId || b.id !== atual.baixoId)
    .map(({ c, b }) => ({
      look: { cimaId: c.id, baixoId: b.id },
      pontos: (leves.includes(b.forma) ? 2 : 0) + (b.ocasiao === 'casual' ? 1 : 0),
    }))
    .sort((x, y) => y.pontos - x.pontos)
  return opcoes[0]?.look
}

interface Dados {
  cimas: Peca[]
  baixos: Peca[]
  cima: Peca
  baixo: Peca
  veredito: Veredito
  salvo: boolean
  salvos: { look: Look; rotulo: string }[]
  totalPecas: number
  foto?: FotoCorpo
  /** Texto de andamento ou de erro ao trocar a foto. */
  avisoFoto: string
  lendoFoto: boolean
  escolherFoto: () => void
  tirarFoto: () => void
  escolherCima: (id: string) => void
  escolherBaixo: (id: string) => void
  girar: (parte: 'cima' | 'baixo', passo: number) => void
  abrir: (look: Look) => void
  sortear: () => void
  sugerir: () => void
  alternarSalvo: () => void
}

export function Provador() {
  const { pecas, looks, alternarLook, fotoCorpo, definirFotoCorpo } = useCloset()
  const arquivo = useRef<HTMLInputElement>(null)
  const [lendoFoto, setLendoFoto] = useState(false)
  const [avisoFoto, setAvisoFoto] = useState('')

  async function aoEscolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const escolhido = evento.target.files?.[0]
    evento.target.value = ''
    if (!escolhido) return
    setLendoFoto(true)
    setAvisoFoto('Procurando você na foto...')
    try {
      const lida = await lerFotoCorpo(escolhido)
      const pose = await detectarPose(lida.tela)
      if (pose) {
        definirFotoCorpo({ dataUrl: lida.dataUrl, largura: lida.largura, altura: lida.altura, pose })
        setAvisoFoto('')
      } else {
        setAvisoFoto(
          'Não achei o corpo inteiro nessa foto. Use uma foto de frente, em pé, da cabeça aos pés.',
        )
      }
    } catch {
      setAvisoFoto('Não foi possível ler a foto agora. Confira a internet e tente de novo.')
    } finally {
      setLendoFoto(false)
    }
  }
  const largo = useTelaLarga()
  const cimas = pecas.filter((p) => p.categoria === 'cima')
  const baixos = pecas.filter((p) => p.categoria === 'baixo')
  const [cimaId, setCimaId] = useState(cimas[0]?.id)
  const [baixoId, setBaixoId] = useState((baixos[1] ?? baixos[0])?.id)

  const cima = cimas.find((p) => p.id === cimaId) ?? cimas[0]
  const baixo = baixos.find((p) => p.id === baixoId) ?? baixos[0]

  if (!cima || !baixo) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[390px] flex-col justify-center gap-4 p-5">
        <div className="bv bg-janela shadow-[5px_5px_0_var(--color-sombra)]">
          <div className="bg-vinho px-2 py-[5px] font-px text-[15px] text-white">provador.exe</div>
          <div className="flex flex-col gap-3 p-4">
            <p>Para provar um look, o closet precisa de pelo menos uma peça de cima e uma de baixo.</p>
            <a href="#/cadastro" className="btn-primario">
              Cadastrar peça
            </a>
            <a href="#/closet" className="text-center font-bold underline">
              Ver meu closet
            </a>
          </div>
        </div>
      </main>
    )
  }

  const atual: Look = { cimaId: cima.id, baixoId: baixo.id }
  const nome = (id: string) => pecas.find((p) => p.id === id)?.nome ?? ''
  const abrir = (look: Look) => {
    setCimaId(look.cimaId)
    setBaixoId(look.baixoId)
  }
  const aoAcaso = (lista: Peca[]) => lista[Math.floor(Math.random() * lista.length)].id

  const dados: Dados = {
    cimas,
    baixos,
    cima,
    baixo,
    veredito: avaliar(cima, baixo),
    salvo: looks.some((l) => l.cimaId === cima.id && l.baixoId === baixo.id),
    salvos: looks.map((look) => ({
      look,
      rotulo: `${nome(look.cimaId)} + ${nome(look.baixoId)}`,
    })),
    totalPecas: pecas.length,
    foto: fotoCorpo,
    avisoFoto,
    lendoFoto,
    escolherFoto: () => arquivo.current?.click(),
    tirarFoto: () => {
      definirFotoCorpo()
      setAvisoFoto('')
    },
    escolherCima: setCimaId,
    escolherBaixo: setBaixoId,
    girar: (parte, passo) => {
      const lista = parte === 'cima' ? cimas : baixos
      const i = lista.indexOf(parte === 'cima' ? cima : baixo)
      const proxima = lista[(i + passo + lista.length) % lista.length].id
      if (parte === 'cima') setCimaId(proxima)
      else setBaixoId(proxima)
    },
    abrir,
    sortear: () => abrir({ cimaId: aoAcaso(cimas), baixoId: aoAcaso(baixos) }),
    sugerir: () => {
      const look = lookParaCalor(cimas, baixos, atual)
      if (look) abrir(look)
    },
    alternarSalvo: () => alternarLook(atual),
  }

  return (
    <>
      <input ref={arquivo} type="file" accept="image/*" hidden onChange={aoEscolherFoto} />
      {largo ? <Largo {...dados} /> : <Celular {...dados} />}
    </>
  )
}

function BarraDeTitulo({ grande = false }: { grande?: boolean }) {
  const botao = `bv flex items-center justify-center bg-janela font-px text-tinta ${
    grande ? 'h-5 w-[22px] text-sm' : 'h-4 w-[18px] text-xs'
  }`
  return (
    <div className="flex items-center justify-between gap-2 bg-vinho px-2 py-[5px] text-white">
      <div className="flex items-center gap-2">
        <Cabide tamanho={grande ? 24 : 22} cor="#FFFFFF" />
        <h1 className={`font-px font-semibold ${grande ? 'text-lg tracking-wide' : 'text-base'}`}>
          closet.exe — provador
        </h1>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        <span className={botao}>_</span>
        <span className={botao}>□</span>
        <span className={botao}>×</span>
      </div>
    </div>
  )
}

function Coluna({
  titulo,
  rotulo,
  pecas,
  escolhida,
  aoEscolher,
  aoGirar,
  grande = false,
}: {
  titulo: string
  rotulo: string
  pecas: Peca[]
  escolhida: Peca
  aoEscolher: (id: string) => void
  aoGirar?: (passo: number) => void
  grande?: boolean
}) {
  return (
    <>
      <h2 className={`text-center font-px font-semibold ${grande ? 'text-base' : 'text-xs'}`}>
        {titulo}
      </h2>
      {aoGirar && (
        <button
          type="button"
          className="btn h-7 flex-none"
          aria-label={`${rotulo}: peça anterior`}
          onClick={() => aoGirar(-1)}
        >
          <Seta paraCima />
        </button>
      )}
      <div
        role="group"
        aria-label={rotulo}
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${grande ? 'gap-1.5' : 'gap-1'}`}
      >
        {pecas.map((p) => {
          const marcada = p.id === escolhida.id
          return (
            <button
              key={p.id}
              type="button"
              aria-label={p.nome + (p.estampada ? ', estampada' : '')}
              aria-pressed={marcada}
              title={p.nome}
              onClick={() => aoEscolher(p.id)}
              className={`relative flex cursor-pointer items-center justify-center ${
                grande ? 'h-[62px] flex-none' : 'min-h-11 flex-[1_1_0]'
              }`}
              style={{
                background: marcada ? '#FBE3EC' : '#FFFFFF',
                border: marcada ? '3px solid #A63D6E' : '2px solid #B9AFC4',
              }}
            >
              <PecaDesenho peca={p} tamanho={grande ? 48 : 38} traco={grande ? 2 : 2.5} />
              {grande && p.estampada && (
                <span className="absolute right-[3px] bottom-0.5 bg-white px-[3px] font-px text-[11px]">
                  estampa
                </span>
              )}
            </button>
          )
        })}
      </div>
      {aoGirar && (
        <button
          type="button"
          className="btn h-7 flex-none"
          aria-label={`${rotulo}: próxima peça`}
          onClick={() => aoGirar(1)}
        >
          <Seta />
        </button>
      )}
    </>
  )
}

function Celular(d: Dados) {
  const { veredito } = d
  return (
    <div className="flex h-dvh flex-col px-2 pt-3 pb-[18px]">
      <div className="bv flex min-h-0 flex-1 flex-col bg-janela shadow-[5px_5px_0_var(--color-sombra)]">
        <BarraDeTitulo />
        <nav aria-label="Menu" className="flex gap-4 border-b-2 border-linha px-2 py-[5px] text-sm">
          <a href="#/">Início</a>
          <a href="#/closet">Closet</a>
          <a href="#/cadastro">Cadastrar</a>
        </nav>

        <div className="flex min-h-0 flex-1 gap-[5px] p-1.5">
          <section className="bv flex w-14 flex-none flex-col gap-1 p-[3px]">
            <Coluna
              titulo="CIMA"
              rotulo="Partes de cima"
              pecas={d.cimas}
              escolhida={d.cima}
              aoEscolher={d.escolherCima}
            />
          </section>
          <section
            aria-label="Provador"
            className="af flex min-w-0 flex-[1_1_0] flex-col items-center justify-between bg-white px-0.5 py-1.5"
          >
            <div className="flex w-full items-center justify-between gap-1 px-1">
              <span className="bg-rosa-claro px-[5px] py-px font-px text-[11px]">
                {d.foto ? 'sua foto' : 'modelo demo'}
              </span>
              {d.foto && (
                <button type="button" className="btn px-1.5 text-[11px]" onClick={d.tirarFoto}>
                  voltar à demo
                </button>
              )}
            </div>
            {d.avisoFoto && (
              <p role="status" className="px-1 text-center text-xs text-aviso">
                {d.avisoFoto}
              </p>
            )}
            <Modelo cima={d.cima} baixo={d.baixo} foto={d.foto} className="min-h-0 w-full flex-1" />
            <p className="px-0.5 text-center font-px text-xs leading-tight">
              {d.cima.nome} + {d.baixo.nome}
            </p>
          </section>
          <section className="bv flex w-14 flex-none flex-col gap-1 p-[3px]">
            <Coluna
              titulo="BAIXO"
              rotulo="Partes de baixo"
              pecas={d.baixos}
              escolhida={d.baixo}
              aoEscolher={d.escolherBaixo}
            />
          </section>
        </div>

        <div className="flex items-stretch gap-1.5 px-1.5 pb-1.5">
          <div role="toolbar" aria-label="Ferramentas" className="bv flex flex-1 gap-[3px] p-[3px]">
            <button
              type="button"
              className="btn flex h-11 flex-[1_1_0] items-center justify-center"
              aria-label="Sortear look"
              onClick={d.sortear}
            >
              <Sortear tamanho={20} />
            </button>
            <button
              type="button"
              className="btn flex h-11 flex-[1_1_0] items-center justify-center"
              aria-label="Sugerir look pelo clima"
              onClick={d.sugerir}
            >
              <Sol tamanho={20} />
            </button>
            <button
              type="button"
              className="btn flex h-11 flex-[1_1_0] items-center justify-center"
              aria-label={d.salvo ? 'Tirar look dos favoritos' : 'Salvar look nos favoritos'}
              aria-pressed={d.salvo}
              onClick={d.alternarSalvo}
            >
              <Coracao tamanho={20} cheio={d.salvo} />
            </button>
            <button
              type="button"
              className="btn flex h-11 flex-[1_1_0] items-center justify-center"
              aria-label="Usar minha foto"
              disabled={d.lendoFoto}
              onClick={d.escolherFoto}
            >
              <Pessoa tamanho={20} />
            </button>
            <a
              href="#/cadastro"
              className="btn flex h-11 flex-[1_1_0] items-center justify-center"
              aria-label="Cadastrar peça"
            >
              <Camera tamanho={20} />
            </a>
          </div>
          <div className="af flex w-[58px] flex-none items-center justify-center bg-white text-center font-px text-[11px] leading-tight">
            toque e prove
          </div>
        </div>

        <div className="bv mx-1.5 mb-1.5 bg-janela" aria-live="polite">
          <div className="bg-borda px-1.5 py-0.5 font-px text-xs text-white">veredito.txt</div>
          <div className="m-1 flex items-start gap-2 bg-white p-2">
            {veredito.combina ? <Certo tamanho={30} /> : <Alerta tamanho={30} />}
            <div className="flex min-w-0 flex-col gap-0.5">
              <p
                className={`font-px text-lg font-bold ${veredito.combina ? 'text-ok' : 'text-aviso'}`}
              >
                {veredito.combina ? 'Combina!' : 'Não combina'}
              </p>
              <p className="text-sm leading-snug">
                {veredito.motivos
                  .filter((m) => m.bom === veredito.combina)
                  .map((m) => m.texto)
                  .join(' ')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-[3px] border-t-2 border-linha p-[3px] text-xs">
          <span className="af px-1.5 py-px">{d.totalPecas} peças</span>
          <span className="af px-1.5 py-px">{d.salvos.length} salvos</span>
          <span className="af flex-1 px-1.5 py-px">
            {CLIMA.cidade} {CLIMA.graus}°C (demo)
          </span>
        </div>
      </div>
    </div>
  )
}

function Largo(d: Dados) {
  const { veredito } = d
  const atalho = 'btn flex h-9 items-center justify-center'
  return (
    <div className="min-h-dvh px-5 py-8">
      <div className="bv mx-auto max-w-[1200px] bg-janela shadow-[6px_6px_0_var(--color-sombra)]">
        <BarraDeTitulo grande />
        <nav aria-label="Menu" className="flex flex-wrap gap-5 border-b-2 border-linha px-3 py-1.5">
          <a href="#/">Início</a>
          <a href="#/closet">Meu closet</a>
          <a href="#/cadastro">Cadastrar peça</a>
        </nav>

        <div className="flex flex-wrap items-stretch gap-3 p-3">
          <div className="flex w-[92px] flex-none flex-col gap-2.5">
            <div className="bv grid grid-cols-2 gap-1 bg-janela p-1.5">
              <span className="af flex h-9 items-center justify-center bg-rosa-claro" title="Provador">
                <Cabide />
              </span>
              <a href="#/closet" className={atalho} aria-label="Meu closet" title="Meu closet">
                <Armario />
              </a>
              <a href="#/cadastro" className={atalho} aria-label="Cadastrar peça" title="Cadastrar peça">
                <Camera />
              </a>
              <button
                type="button"
                className={atalho}
                aria-label={d.salvo ? 'Tirar look dos favoritos' : 'Salvar look nos favoritos'}
                aria-pressed={d.salvo}
                title="Favoritos"
                onClick={d.alternarSalvo}
              >
                <Coracao cheio={d.salvo} />
              </button>
              <button
                type="button"
                className={atalho}
                aria-label="Sugerir look pelo clima"
                title="Clima"
                onClick={d.sugerir}
              >
                <Sol />
              </button>
              <button
                type="button"
                className={atalho}
                aria-label="Sortear look"
                title="Sortear"
                onClick={d.sortear}
              >
                <Sortear />
              </button>
            </div>
            <div className="af bg-white px-1.5 py-2 text-center font-px text-sm leading-tight">
              clique numa peça e prove
            </div>
          </div>

          <section className="bv flex max-h-[560px] w-[120px] flex-none flex-col gap-1.5 bg-janela p-2">
            <Coluna
              grande
              titulo="CIMA"
              rotulo="Partes de cima"
              pecas={d.cimas}
              escolhida={d.cima}
              aoEscolher={d.escolherCima}
              aoGirar={(passo) => d.girar('cima', passo)}
            />
          </section>

          <section
            aria-label="Provador"
            className="af flex min-w-0 flex-[1_1_340px] flex-col items-center gap-2 bg-white p-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 self-stretch">
              <span className="bg-rosa-claro px-2 py-[3px] font-px text-sm">
                foto: {d.foto ? 'você' : 'modelo demo'}
              </span>
              <div className="flex gap-1.5">
                {d.foto && (
                  <button type="button" className="btn min-h-9 px-2.5 text-sm" onClick={d.tirarFoto}>
                    Voltar à modelo demo
                  </button>
                )}
                <button
                  type="button"
                  className="btn flex min-h-9 items-center gap-1.5 px-2.5 text-sm"
                  disabled={d.lendoFoto}
                  onClick={d.escolherFoto}
                >
                  <Pessoa tamanho={18} />
                  {d.foto ? 'Trocar foto' : 'Usar minha foto'}
                </button>
              </div>
            </div>
            {d.avisoFoto && (
              <p role="status" className="text-center text-sm text-aviso">
                {d.avisoFoto}
              </p>
            )}
            <Modelo
              cima={d.cima}
              baixo={d.baixo}
              foto={d.foto}
              className={d.foto ? 'h-[470px] max-w-full' : 'h-[470px] w-[250px] max-w-full'}
            />
            <p className="text-center font-px text-base">
              {d.cima.nome} + {d.baixo.nome}
            </p>
          </section>

          <section className="bv flex max-h-[560px] w-[120px] flex-none flex-col gap-1.5 bg-janela p-2">
            <Coluna
              grande
              titulo="BAIXO"
              rotulo="Partes de baixo"
              pecas={d.baixos}
              escolhida={d.baixo}
              aoEscolher={d.escolherBaixo}
              aoGirar={(passo) => d.girar('baixo', passo)}
            />
          </section>

          <section
            aria-label="Veredito"
            className="bv flex max-w-[340px] min-w-0 flex-[1_1_250px] flex-col bg-janela"
          >
            <div className="bg-borda px-2 py-1 font-px text-sm text-white">veredito.txt</div>
            <div className="flex flex-col gap-3 p-3.5">
              <div className="af flex flex-col gap-2.5 bg-white p-3.5" aria-live="polite">
                <div className="flex items-center gap-2.5">
                  {veredito.combina ? <Certo /> : <Alerta />}
                  <p
                    className={`font-px text-2xl font-bold ${veredito.combina ? 'text-ok' : 'text-aviso'}`}
                  >
                    {veredito.combina ? 'Combina!' : 'Não combina'}
                  </p>
                </div>
                <ul className="flex flex-col gap-2 leading-snug">
                  {veredito.motivos.map((m) => (
                    <li key={m.texto} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className={`flex-none font-px font-bold ${m.bom ? 'text-ok' : 'text-aviso'}`}
                      >
                        {m.bom ? '+' : '!'}
                      </span>
                      <span>{m.texto}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn flex min-h-11 flex-[1_1_140px] items-center justify-center gap-1.5 font-bold"
                  aria-pressed={d.salvo}
                  onClick={d.alternarSalvo}
                >
                  <Coracao tamanho={18} cheio={d.salvo} />
                  {d.salvo ? 'Tirar dos favoritos' : 'Salvar look'}
                </button>
                <button type="button" className="btn min-h-11 flex-[1_1_100px]" onClick={d.sortear}>
                  Sortear
                </button>
              </div>
              <button
                type="button"
                className="btn flex min-h-11 items-center gap-2 px-2.5 py-2 text-left"
                onClick={d.sugerir}
              >
                <Sol />
                <span>
                  Sugerir pelo clima: {CLIMA.cidade}, {CLIMA.graus}°C, sol (demo)
                </span>
              </button>

              <div>
                <h3 className="mb-1.5 font-px text-[15px] font-semibold">
                  Looks salvos ({d.salvos.length})
                </h3>
                {d.salvos.length === 0 ? (
                  <p className="text-sm text-tinta-suave">
                    Nenhum ainda. Salve um look para ele aparecer aqui.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {d.salvos.map((s) => (
                      <button
                        key={`${s.look.cimaId}|${s.look.baixoId}`}
                        type="button"
                        className="btn min-h-9 px-2 py-1.5 text-left text-sm"
                        onClick={() => d.abrir(s.look)}
                      >
                        ♥ {s.rotulo}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 px-3 pb-3">
          <span className="font-px text-sm">Cores das peças:</span>
          <div className="af flex flex-wrap gap-[3px] bg-white p-[3px]">
            {[...d.cimas, ...d.baixos].map((p) => {
              const noLook = p.id === d.cima.id || p.id === d.baixo.id
              return (
                <span
                  key={p.id}
                  title={p.nome}
                  className="size-[26px]"
                  style={{
                    background: p.corHex,
                    border: noLook ? '3px solid #2B2233' : '1px solid #B9AFC4',
                  }}
                />
              )
            })}
          </div>
          <span className="text-sm text-tinta-suave">contorno grosso = cores do look atual</span>
        </div>

        <div className="flex flex-wrap gap-1 border-t-2 border-linha p-1 text-sm">
          <span className="af px-2 py-0.5">{d.totalPecas} peças no closet</span>
          <span className="af px-2 py-0.5">{d.salvos.length} looks salvos</span>
          <span className="af flex-auto px-2 py-0.5">avaliado na hora, com regras locais</span>
        </div>
      </div>
    </div>
  )
}
