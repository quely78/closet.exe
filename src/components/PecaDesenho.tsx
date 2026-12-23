import { ICONE } from '../domain/pecas.ts'
import type { Peca } from '../domain/pecas.ts'

interface Props {
  peca: Pick<Peca, 'forma' | 'corHex' | 'foto'>
  tamanho: number
  traco?: number
}

/** A foto da peça; sem foto, o desenho dela na cor cadastrada. */
export function PecaDesenho({ peca, tamanho, traco = 2 }: Props) {
  if (peca.foto) {
    return (
      <img
        src={peca.foto}
        alt=""
        className="max-h-full max-w-full object-contain"
        style={{ width: tamanho, height: tamanho }}
      />
    )
  }
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d={ICONE[peca.forma]}
        fill={peca.corHex}
        stroke="#2B2233"
        strokeWidth={traco}
        strokeLinejoin="round"
      />
    </svg>
  )
}
