import { describe, expect, it } from 'vitest'
import { contornoDeBaixo, contornoDeCima } from './roupaNaFoto.ts'
import type { Pose } from './roupaNaFoto.ts'

// Pessoa em pé, de frente, numa foto de 400 x 900.
const pose: Pose = {
  ombros: [{ x: 150, y: 200 }, { x: 250, y: 200 }],
  cotovelos: [{ x: 135, y: 320 }, { x: 265, y: 320 }],
  quadris: [{ x: 170, y: 450 }, { x: 230, y: 450 }],
  joelhos: [{ x: 168, y: 620 }, { x: 232, y: 620 }],
  tornozelos: [{ x: 166, y: 800 }, { x: 234, y: 800 }],
}

const numeros = (contorno: string) => (contorno.match(/-?\d+(\.\d+)?/g) ?? []).map(Number)
const maiorY = (contorno: string) => Math.max(...numeros(contorno).filter((_, i) => i % 2 === 1))

describe('roupa sobre a foto', () => {
  it('gera contornos fechados e sem números inválidos', () => {
    const contornos = [
      contornoDeCima(pose),
      ...(['saia', 'midi', 'calca', 'short'] as const).map((f) => contornoDeBaixo(pose, f)),
    ]
    for (const c of contornos) {
      expect(c.startsWith('M')).toBe(true)
      expect(c.endsWith('Z')).toBe(true)
      expect(c).not.toMatch(/NaN|Infinity/)
    }
  })

  it('a blusa cobre dos ombros ao quadril', () => {
    expect(maiorY(contornoDeCima(pose))).toBeGreaterThan(450)
    expect(maiorY(contornoDeCima(pose))).toBeLessThan(500)
  })

  it('cada peça de baixo termina na altura certa da perna', () => {
    const short = maiorY(contornoDeBaixo(pose, 'short'))
    const saia = maiorY(contornoDeBaixo(pose, 'saia'))
    const midi = maiorY(contornoDeBaixo(pose, 'midi'))
    const calca = maiorY(contornoDeBaixo(pose, 'calca'))
    expect(short).toBeLessThan(saia) // short acaba antes da saia
    expect(saia).toBeLessThan(620) // saia acaba acima do joelho
    expect(midi).toBeGreaterThan(620) // midi passa do joelho
    expect(calca).toBe(800) // calça vai até o tornozelo
  })
})
