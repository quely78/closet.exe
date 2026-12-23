import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Camera, Voltar } from '../components/Icones.tsx'
import { PecaDesenho } from '../components/PecaDesenho.tsx'
import { Tela } from '../components/Tela.tsx'
import { CATEGORIAS, CORES, corMaisProxima, formaPadrao, OCASIOES } from '../domain/pecas.ts'
import type { Categoria, Cor, Ocasiao, Peca } from '../domain/pecas.ts'
import { useCloset } from '../hooks/useCloset.tsx'
import { ir } from '../hooks/useRota.ts'
import { lerFoto } from '../lib/foto.ts'

const XADREZ = 'repeating-conic-gradient(#E6DEEB 0% 25%, #FFFFFF 0% 50%) 0 0 / 16px 16px'

export function Cadastro({ id }: { id?: string }) {
  const { pecas, salvarPeca } = useCloset()
  const original = id ? pecas.find((p) => p.id === id) : undefined

  const [nome, setNome] = useState(original?.nome ?? '')
  const [categoria, setCategoria] = useState<Categoria>(original?.categoria ?? 'cima')
  const [ocasiao, setOcasiao] = useState<Ocasiao>(original?.ocasiao ?? 'casual')
  const [estampada, setEstampada] = useState(original?.estampada ?? false)
  const [foto, setFoto] = useState(original?.foto)
  // null = manter a cor que a peça já tinha
  const [cor, setCor] = useState<Cor | null>(original ? null : CORES[0])
  const [detectada, setDetectada] = useState(false)
  const [erro, setErro] = useState('')
  const camera = useRef<HTMLInputElement>(null)
  const galeria = useRef<HTMLInputElement>(null)

  const corHex = cor?.hex ?? original?.corHex ?? CORES[0].hex
  const corNome = cor?.nome ?? original?.corNome ?? CORES[0].nome
  const forma =
    original && original.categoria === categoria ? original.forma : formaPadrao(categoria)

  async function aoEscolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    try {
      const lida = await lerFoto(arquivo)
      setFoto(lida.dataUrl)
      setCor(corMaisProxima(lida.corHex))
      setDetectada(true)
      setErro('')
    } catch {
      setErro('Não foi possível abrir essa foto. Tente outra imagem.')
    }
  }

  function aoSalvar(evento: FormEvent) {
    evento.preventDefault()
    const peca: Peca = {
      id: original?.id ?? crypto.randomUUID(),
      nome: nome.trim(),
      categoria,
      ocasiao,
      estampada,
      forma,
      foto,
      corHex,
      corNome: corNome.toLowerCase(),
      matiz: cor?.matiz ?? original?.matiz ?? 0,
      neutra: cor?.neutra ?? original?.neutra ?? false,
      corEstampa: estampada ? original?.corEstampa : undefined,
    }
    salvarPeca(peca)
    ir('/closet')
  }

  return (
    <Tela>
      <header className="flex items-center gap-2.5 bg-vinho px-4 pt-3.5 pb-2.5 text-white">
        <a
          href="#/closet"
          aria-label="Voltar ao closet"
          className="bv flex size-10 items-center justify-center bg-janela"
        >
          <Voltar />
        </a>
        <h1 className="font-px text-[22px] font-semibold">
          {original ? 'editar_peca.exe' : 'nova_peca.exe'}
        </h1>
      </header>

      <form onSubmit={aoSalvar} className="flex min-h-0 flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-3.5">
          <div className="flex gap-3">
            <div
              className="af flex h-44 w-40 flex-none items-center justify-center"
              style={{ background: XADREZ }}
            >
              <PecaDesenho peca={{ forma, corHex, foto }} tamanho={foto ? 150 : 120} traco={1.5} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <input
                ref={camera}
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={aoEscolherFoto}
              />
              <input ref={galeria} type="file" accept="image/*" hidden onChange={aoEscolherFoto} />
              <button
                type="button"
                className="btn flex min-h-11 items-center gap-1.5 px-2 text-sm"
                onClick={() => camera.current?.click()}
              >
                <Camera tamanho={18} />
                Tirar foto
              </button>
              <button
                type="button"
                className="btn min-h-11 px-2 text-left text-sm"
                onClick={() => galeria.current?.click()}
              >
                Escolher da galeria
              </button>
              <button type="button" className="btn min-h-11 px-2 py-1 text-left text-sm" disabled>
                Remover fundo (em breve)
              </button>
            </div>
          </div>
          {erro && (
            <p role="alert" className="af bg-white p-2 text-sm text-aviso">
              {erro}
            </p>
          )}

          <label className="rotulo">
            Nome
            <input
              className="campo"
              type="text"
              required
              maxLength={60}
              placeholder="Ex.: Baby look rosa"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </label>

          <fieldset>
            <legend className="mb-1.5 text-[15px] font-bold">Categoria</legend>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIAS.map((c) => (
                <button
                  key={c.valor}
                  type="button"
                  className="chip"
                  aria-pressed={c.valor === categoria}
                  onClick={() => setCategoria(c.valor)}
                >
                  {c.rotulo}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-[15px] font-bold">Cor</legend>
            <p className="text-sm text-tinta-suave">
              {detectada ? 'Detectada na foto: ' : 'Escolhida: '}
              <strong className="text-tinta">{corNome}</strong>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CORES.map((c) => {
                const marcada = c.hex === corHex
                return (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.nome}
                    aria-pressed={marcada}
                    className="size-8 cursor-pointer"
                    style={{
                      background: c.hex,
                      border: marcada ? '4px solid #2B2233' : '2px solid #B9AFC4',
                    }}
                    onClick={() => {
                      setCor(c)
                      setDetectada(false)
                    }}
                  />
                )
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-1.5 text-[15px] font-bold">Ocasião</legend>
            <div className="flex flex-wrap gap-1.5">
              {OCASIOES.map((o) => (
                <button
                  key={o.valor}
                  type="button"
                  className="chip"
                  aria-pressed={o.valor === ocasiao}
                  onClick={() => setOcasiao(o.valor)}
                >
                  {o.rotulo}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex min-h-9 items-center gap-2.5 text-[15px]">
            <input
              type="checkbox"
              className="size-5 accent-vinho"
              checked={estampada}
              onChange={(e) => setEstampada(e.target.checked)}
            />
            É estampada
          </label>
        </div>

        <div className="bv bg-janela px-4 pt-3 pb-5">
          <button type="submit" className="btn-primario mx-auto max-w-[528px]">
            Salvar no closet
          </button>
        </div>
      </form>
    </Tela>
  )
}
