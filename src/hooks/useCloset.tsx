import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { PECAS_DEMO } from '../domain/pecas.ts'
import type { Look, Peca } from '../domain/pecas.ts'
import type { Pose } from '../domain/roupaNaFoto.ts'

// Por enquanto o closet fica guardado neste navegador (localStorage),
// começando pelas peças de demonstração.
const CHAVE = 'closet.exe:v1'

/** Foto de corpo inteiro da pessoa, com os pontos do corpo já achados. */
export interface FotoCorpo {
  dataUrl: string
  largura: number
  altura: number
  pose: Pose
}

interface Estado {
  pecas: Peca[]
  looks: Look[]
  fotoCorpo?: FotoCorpo
}

interface Closet extends Estado {
  salvarPeca: (peca: Peca) => void
  excluirPeca: (id: string) => void
  alternarLook: (look: Look) => void
  /** Guarda a foto de corpo inteiro; sem argumento, volta para a modelo demo. */
  definirFotoCorpo: (foto?: FotoCorpo) => void
}

function carregar(): Estado {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo) {
      const dados = JSON.parse(salvo) as Partial<Estado>
      if (Array.isArray(dados.pecas) && Array.isArray(dados.looks)) {
        return { pecas: dados.pecas, looks: dados.looks, fotoCorpo: dados.fotoCorpo }
      }
    }
  } catch {
    // dado guardado ilegível: volta para o closet demo
  }
  return { pecas: PECAS_DEMO, looks: [] }
}

const Contexto = createContext<Closet | null>(null)

export function ClosetProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState(carregar)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado))
    } catch {
      // sem espaço ou sem permissão: o closet segue valendo só nesta visita
    }
  }, [estado])

  const salvarPeca = useCallback((peca: Peca) => {
    setEstado((e) => ({
      ...e,
      pecas: e.pecas.some((p) => p.id === peca.id)
        ? e.pecas.map((p) => (p.id === peca.id ? peca : p))
        : [...e.pecas, peca],
    }))
  }, [])

  const excluirPeca = useCallback((id: string) => {
    setEstado((e) => ({
      ...e,
      pecas: e.pecas.filter((p) => p.id !== id),
      looks: e.looks.filter((l) => l.cimaId !== id && l.baixoId !== id),
    }))
  }, [])

  const alternarLook = useCallback((look: Look) => {
    setEstado((e) => {
      const igual = (l: Look) => l.cimaId === look.cimaId && l.baixoId === look.baixoId
      return {
        ...e,
        looks: e.looks.some(igual) ? e.looks.filter((l) => !igual(l)) : [...e.looks, look],
      }
    })
  }, [])

  const definirFotoCorpo = useCallback((fotoCorpo?: FotoCorpo) => {
    setEstado((e) => ({ ...e, fotoCorpo }))
  }, [])

  const valor = useMemo(
    () => ({ ...estado, salvarPeca, excluirPeca, alternarLook, definirFotoCorpo }),
    [estado, salvarPeca, excluirPeca, alternarLook, definirFotoCorpo],
  )

  return <Contexto value={valor}>{children}</Contexto>
}

export function useCloset(): Closet {
  const closet = useContext(Contexto)
  if (!closet) throw new Error('useCloset precisa estar dentro de ClosetProvider')
  return closet
}
