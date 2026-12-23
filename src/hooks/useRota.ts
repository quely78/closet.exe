import { useSyncExternalStore } from 'react'

// Rotas pelo "#" do endereço (ex.: #/closet): funcionam em qualquer hospedagem
// de arquivos estáticos, sem configurar redirecionamento.
function lerRota(): string {
  return window.location.hash.replace(/^#/, '') || '/'
}

function assinar(avisar: () => void): () => void {
  window.addEventListener('hashchange', avisar)
  return () => window.removeEventListener('hashchange', avisar)
}

export function useRota(): string {
  return useSyncExternalStore(assinar, lerRota)
}

export function ir(rota: string): void {
  window.location.hash = rota
}
