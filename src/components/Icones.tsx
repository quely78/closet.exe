const TINTA = '#2B2233'

interface Props {
  tamanho?: number
  cor?: string
  traco?: number
}

export function Cabide({ tamanho = 24, cor = TINTA, traco = 2 }: Props) {
  return (
    <svg width={tamanho} height={(tamanho * 20) / 24} viewBox="0 0 24 20" aria-hidden="true">
      <path
        d="M9.6 3.9a2.4 2.4 0 1 1 2.4 2.4v1.3M12 7.6 2.7 15.3c-.9.8-.4 2.2.8 2.2h17c1.2 0 1.7-1.4.8-2.2z"
        fill="none"
        stroke={cor}
        strokeWidth={traco}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Armario({ tamanho = 22, cor = TINTA, fundo = 'none' }: Props & { fundo?: string }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <rect x="3" y="3" width="16" height="16" fill={fundo} stroke={cor} strokeWidth="2" />
      <path d="M11 3v16M8 10v2M14 10v2" stroke={cor} strokeWidth="2" />
    </svg>
  )
}

export function Camera({ tamanho = 22, cor = TINTA }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <rect x="2" y="6" width="18" height="13" fill="none" stroke={cor} strokeWidth="2" />
      <circle cx="11" cy="12.5" r="3.5" fill="none" stroke={cor} strokeWidth="2" />
      <path d="M7 6l2-3h4l2 3" fill="none" stroke={cor} strokeWidth="2" />
    </svg>
  )
}

export function Coracao({ tamanho = 22, cheio = false }: Props & { cheio?: boolean }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <path
        d="M11 19 3 11a4.5 4.5 0 0 1 8-5 4.5 4.5 0 0 1 8 5z"
        fill={cheio ? '#E0559A' : 'none'}
        stroke={TINTA}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Sol({ tamanho = 22 }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="4" fill="#F2C94C" stroke={TINTA} strokeWidth="2" />
      <path
        d="M11 1v3M11 18v3M1 11h3M18 11h3M4 4l2 2M16 16l2 2M4 18l2-2M16 6l2-2"
        stroke={TINTA}
        strokeWidth="2"
      />
    </svg>
  )
}

export function Sortear({ tamanho = 22 }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <path
        d="M3 6h4l8 10h4M3 16h4l8-10h4M17 3l3 3-3 3M17 13l3 3-3 3"
        fill="none"
        stroke={TINTA}
        strokeWidth="2"
      />
    </svg>
  )
}

export function Voltar() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M11 2 4 8l7 6" fill="none" stroke={TINTA} strokeWidth="2.5" />
    </svg>
  )
}

export function Seta({ paraCima = false }: { paraCima?: boolean }) {
  return (
    <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" className="mx-auto">
      <path d={paraCima ? 'M1 9 7 2l6 7' : 'M1 1l6 7 6-7'} fill="none" stroke={TINTA} strokeWidth="2" />
    </svg>
  )
}

export function Certo({ tamanho = 40 }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 40 40" aria-hidden="true" className="flex-none">
      <circle cx="20" cy="20" r="17" fill="#2E7D4F" />
      <path
        d="M11 20l6 6 12-13"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Alerta({ tamanho = 40 }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 40 40" aria-hidden="true" className="flex-none">
      <path d="M20 3 38 36H2z" fill="#F2B544" stroke={TINTA} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M20 14v10M20 29v1" stroke={TINTA} strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Pessoa({ tamanho = 22 }: Props) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="5" r="3" fill="none" stroke={TINTA} strokeWidth="2" />
      <path d="M5 21v-7q0-4 6-4t6 4v7" fill="none" stroke={TINTA} strokeWidth="2" />
    </svg>
  )
}
