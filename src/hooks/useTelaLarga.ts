import { useSyncExternalStore } from 'react'

const CONSULTA = '(min-width: 900px)'

function assinar(avisar: () => void): () => void {
  const mq = window.matchMedia(CONSULTA)
  mq.addEventListener('change', avisar)
  return () => mq.removeEventListener('change', avisar)
}

/** Verdadeiro quando cabe o provador de desktop. */
export function useTelaLarga(): boolean {
  return useSyncExternalStore(assinar, () => window.matchMedia(CONSULTA).matches)
}
