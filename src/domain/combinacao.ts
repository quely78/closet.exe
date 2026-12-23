import type { Peca } from './pecas.ts'

export interface Motivo {
  bom: boolean
  texto: string
}

export interface Veredito {
  combina: boolean
  motivos: Motivo[]
}

type Avaliavel = Pick<Peca, 'nome' | 'matiz' | 'neutra' | 'estampada' | 'ocasiao'>

/** Menor distância entre duas cores no círculo cromático, de 0 a 180. */
export function distanciaDeMatiz(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return Math.min(d, 360 - d)
}

/**
 * Diz se uma peça de cima combina com uma de baixo, e por quê.
 * Não combina com duas estampas, com ocasiões diferentes ou com cores
 * que não são vizinhas (até 45°) nem opostas (150° ou mais). Peça neutra
 * combina com qualquer cor.
 */
export function avaliar(cima: Avaliavel, baixo: Avaliavel): Veredito {
  const motivos: Motivo[] = []
  let combina = true

  if (cima.estampada && baixo.estampada) {
    combina = false
    motivos.push({ bom: false, texto: 'Duas estampas juntas brigam por atenção.' })
  }
  if (cima.ocasiao !== baixo.ocasiao) {
    combina = false
    motivos.push({
      bom: false,
      texto: `Ocasiões diferentes: ${cima.ocasiao} com ${baixo.ocasiao}.`,
    })
  }

  if (cima.neutra || baixo.neutra) {
    const neutra = cima.neutra ? cima : baixo
    motivos.push({ bom: true, texto: `${neutra.nome} é neutra e combina com qualquer cor.` })
  } else {
    const distancia = distanciaDeMatiz(cima.matiz, baixo.matiz)
    if (distancia <= 45) {
      motivos.push({ bom: true, texto: 'Cores vizinhas no círculo cromático.' })
    } else if (distancia >= 150) {
      motivos.push({
        bom: true,
        texto: 'Cores opostas no círculo cromático: contraste que funciona.',
      })
    } else {
      combina = false
      motivos.push({
        bom: false,
        texto: 'Essas cores não são vizinhas nem opostas no círculo cromático.',
      })
    }
  }

  return { combina, motivos }
}
