import type { ReactNode } from 'react'

/**
 * Moldura das telas internas: no celular ocupa a tela toda; em telas largas
 * vira uma janela centralizada sobre o fundo rosa (classe .tela no index.css).
 */
export function Tela({ children }: { children: ReactNode }) {
  return <div className="tela">{children}</div>
}
