import { describe, expect, it } from 'vitest'
import { avaliar, distanciaDeMatiz } from './combinacao.ts'
import { corMaisProxima, PECAS_DEMO } from './pecas.ts'

const peca = (nome: string) => {
  const achada = PECAS_DEMO.find((p) => p.nome === nome)
  if (!achada) throw new Error(`peça demo não existe: ${nome}`)
  return achada
}

describe('distanciaDeMatiz', () => {
  it('dá a volta no círculo', () => {
    expect(distanciaDeMatiz(350, 10)).toBe(20)
    expect(distanciaDeMatiz(0, 180)).toBe(180)
  })
})

describe('avaliar', () => {
  it('peça neutra combina com qualquer cor', () => {
    const v = avaliar(peca('Baby look rosa'), peca('Calça jeans'))
    expect(v.combina).toBe(true)
    expect(v.motivos).toEqual([
      { bom: true, texto: 'Calça jeans é neutra e combina com qualquer cor.' },
    ])
  })

  it('cores vizinhas combinam', () => {
    expect(avaliar(peca('Baby look rosa'), peca('Saia xadrez rosa')).combina).toBe(true)
  })

  it('cores opostas combinam', () => {
    // rosa (340) e verde (150): 170 graus de distância
    expect(avaliar(peca('Baby look rosa'), peca('Short verde-menta')).combina).toBe(true)
  })

  it('cores nem vizinhas nem opostas não combinam', () => {
    // lilás (260) e verde (150): 110 graus de distância
    const v = avaliar(peca('Cardigan lilás'), peca('Short verde-menta'))
    expect(v.combina).toBe(false)
    expect(v.motivos.every((m) => !m.bom)).toBe(true)
  })

  it('duas estampas não combinam', () => {
    const v = avaliar(peca('Camisa xadrez amarela'), peca('Saia midi floral'))
    expect(v.combina).toBe(false)
    expect(v.motivos[0].texto).toBe('Duas estampas juntas brigam por atenção.')
  })

  it('ocasiões diferentes não combinam, mesmo com peça neutra', () => {
    const v = avaliar(peca('Blazer bege'), peca('Calça jeans'))
    expect(v.combina).toBe(false)
    expect(v.motivos[0].texto).toBe('Ocasiões diferentes: trabalho com casual.')
  })
})

describe('corMaisProxima', () => {
  it('acha a cor da paleta mais parecida', () => {
    expect(corMaisProxima('#F09AB5').nome).toBe('Rosa')
    expect(corMaisProxima('#101014').nome).toBe('Preto')
    expect(corMaisProxima('#FFFFFF').nome).toBe('Branco')
  })
})
