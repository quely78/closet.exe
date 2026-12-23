import { useId } from 'react'
import type { Peca } from '../domain/pecas.ts'
import { contornoDeBaixo, contornoDeCima, larguraDosOmbros } from '../domain/roupaNaFoto.ts'
import type { FotoCorpo } from '../hooks/useCloset.tsx'
import { Boneca } from './Boneca.tsx'

interface Props {
  cima: Peca
  baixo: Peca
  foto?: FotoCorpo
  className?: string
}

/** Quem veste o look: a pessoa, na foto dela; sem foto, a boneca de demonstração. */
export function Modelo({ cima, baixo, foto, className }: Props) {
  const id = useId()
  if (!foto) return <Boneca cima={cima} baixo={baixo} className={className} />

  const w = larguraDosOmbros(foto.pose)
  const traco = Math.max(1.5, w * 0.022)
  const quadro = w * 0.13
  const preencher = (peca: Peca, parte: string) =>
    peca.estampada ? `url(#${id}-${parte})` : peca.corHex
  const estampa = (peca: Peca, parte: string) => (
    <pattern id={`${id}-${parte}`} width={quadro} height={quadro} patternUnits="userSpaceOnUse">
      <rect width={quadro} height={quadro} fill={peca.corHex} />
      <path
        d={`M0 ${quadro / 2}H${quadro}M${quadro / 2} 0V${quadro}`}
        stroke={peca.corEstampa ?? '#FFFFFF'}
        strokeWidth={quadro * 0.18}
        opacity="0.75"
      />
    </pattern>
  )

  return (
    <svg
      viewBox={`0 0 ${foto.largura} ${foto.altura}`}
      role="img"
      aria-label={`Sua foto vestindo ${cima.nome} e ${baixo.nome}`}
      className={className}
    >
      <defs>
        {estampa(cima, 'cima')}
        {estampa(baixo, 'baixo')}
      </defs>
      <image href={foto.dataUrl} width={foto.largura} height={foto.altura} />
      <path
        d={contornoDeBaixo(foto.pose, baixo.forma)}
        fill={preencher(baixo, 'baixo')}
        stroke="#2B2233"
        strokeWidth={traco}
        strokeLinejoin="round"
      />
      <path
        d={contornoDeCima(foto.pose)}
        fill={preencher(cima, 'cima')}
        stroke="#2B2233"
        strokeWidth={traco}
        strokeLinejoin="round"
      />
    </svg>
  )
}
