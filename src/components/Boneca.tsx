import { useId } from 'react'
import type { Forma, Peca } from '../domain/pecas.ts'

const CIMA = 'M70 100 Q100 112 130 100 L152 148 L138 158 L134 150 L134 214 H66 V150 L62 158 L48 148 Z'

const BAIXO: Partial<Record<Forma, string>> = {
  saia: 'M66 206 H134 L154 296 H46 Z',
  midi: 'M66 206 H134 L158 340 H42 Z',
  calca: 'M66 206 H134 L138 392 H106 L100 262 L94 392 H62 Z',
  short: 'M66 206 H134 L142 272 H104 L100 244 L96 272 H58 Z',
}

function Estampa({ id, peca }: { id: string; peca: Peca }) {
  return (
    <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill={peca.corHex} />
      <path
        d="M0 7H14M7 0V14"
        stroke={peca.corEstampa ?? '#FFFFFF'}
        strokeWidth="2.5"
        opacity="0.75"
      />
    </pattern>
  )
}

interface Props {
  cima: Peca
  baixo: Peca
  className?: string
}

/** A modelo de demonstração vestindo o look escolhido. */
export function Boneca({ cima, baixo, className }: Props) {
  const id = useId()
  const idCima = `${id}-cima`
  const idBaixo = `${id}-baixo`
  const pele = '#E9B994'

  return (
    <svg
      viewBox="0 0 200 420"
      role="img"
      aria-label={`Boneca vestindo ${cima.nome} e ${baixo.nome}`}
      className={className}
    >
      <defs>
        <Estampa id={idCima} peca={cima} />
        <Estampa id={idBaixo} peca={baixo} />
      </defs>
      <path d="M64 60 Q60 124 74 132 H126 Q140 124 136 60 Z" fill="#4A2C2A" />
      <polyline
        points="60,112 46,160 44,226"
        fill="none"
        stroke={pele}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="140,112 154,160 156,226"
        fill="none"
        stroke={pele}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="92" y="84" width="16" height="22" fill={pele} />
      <rect x="78" y="236" width="18" height="156" rx="8" fill={pele} />
      <rect x="104" y="236" width="18" height="156" rx="8" fill={pele} />
      <ellipse cx="85" cy="396" rx="14" ry="7" fill="#A63D6E" />
      <ellipse cx="115" cy="396" rx="14" ry="7" fill="#A63D6E" />
      <path
        d={BAIXO[baixo.forma] ?? BAIXO.calca}
        fill={baixo.estampada ? `url(#${idBaixo})` : baixo.corHex}
        stroke="#2B2233"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d={CIMA}
        fill={cima.estampada ? `url(#${idCima})` : cima.corHex}
        stroke="#2B2233"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="62" r="28" fill="#F1C7A8" />
      <path d="M70 58 Q100 20 130 58 Q114 44 100 50 Q86 42 70 58 Z" fill="#4A2C2A" />
      <circle cx="90" cy="66" r="3" fill="#2B2233" />
      <circle cx="110" cy="66" r="3" fill="#2B2233" />
      <circle cx="84" cy="74" r="4" fill="#F29BB8" opacity="0.7" />
      <circle cx="116" cy="74" r="4" fill="#F29BB8" opacity="0.7" />
      <path d="M93 77 Q100 83 107 77" fill="none" stroke="#2B2233" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
