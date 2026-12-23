export type Categoria = 'cima' | 'baixo' | 'vestido' | 'calcado'
export type Ocasiao = 'casual' | 'trabalho' | 'festa'
/** Desenho usado quando a peça não tem foto (e para vestir a boneca). */
export type Forma = 'top' | 'saia' | 'midi' | 'calca' | 'short' | 'vestido' | 'calcado'

export interface Peca {
  id: string
  nome: string
  categoria: Categoria
  corHex: string
  corNome: string
  /** Posição da cor no círculo cromático, de 0 a 359. */
  matiz: number
  neutra: boolean
  estampada: boolean
  /** Segunda cor da estampa, só para o desenho. */
  corEstampa?: string
  ocasiao: Ocasiao
  forma: Forma
  /** Foto reduzida, guardada como data URL. */
  foto?: string
}

export interface Look {
  cimaId: string
  baixoId: string
}

export const CATEGORIAS: { valor: Categoria; rotulo: string }[] = [
  { valor: 'cima', rotulo: 'Cima' },
  { valor: 'baixo', rotulo: 'Baixo' },
  { valor: 'vestido', rotulo: 'Vestido' },
  { valor: 'calcado', rotulo: 'Calçado' },
]

export const OCASIOES: { valor: Ocasiao; rotulo: string }[] = [
  { valor: 'casual', rotulo: 'Casual' },
  { valor: 'trabalho', rotulo: 'Trabalho' },
  { valor: 'festa', rotulo: 'Festa' },
]

export interface Cor {
  nome: string
  hex: string
  matiz: number
  neutra: boolean
}

export const CORES: Cor[] = [
  { nome: 'Rosa', hex: '#F29BB8', matiz: 340, neutra: false },
  { nome: 'Vermelho', hex: '#C8324B', matiz: 350, neutra: false },
  { nome: 'Laranja', hex: '#F3B16A', matiz: 30, neutra: false },
  { nome: 'Amarelo', hex: '#F2C94C', matiz: 45, neutra: false },
  { nome: 'Verde', hex: '#9ED9B8', matiz: 150, neutra: false },
  { nome: 'Azul', hex: '#5B7DB1', matiz: 215, neutra: false },
  { nome: 'Lilás', hex: '#B9A3E3', matiz: 260, neutra: false },
  { nome: 'Bege', hex: '#D9C3A0', matiz: 35, neutra: true },
  { nome: 'Cinza', hex: '#8A8A93', matiz: 0, neutra: true },
  { nome: 'Preto', hex: '#2A2630', matiz: 0, neutra: true },
  { nome: 'Branco', hex: '#FAFAFA', matiz: 0, neutra: true },
]

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Cor da paleta mais parecida com a cor medida na foto. */
export function corMaisProxima(hex: string): Cor {
  const [r, g, b] = rgb(hex)
  let melhor = CORES[0]
  let menor = Infinity
  for (const cor of CORES) {
    const [cr, cg, cb] = rgb(cor.hex)
    const distancia = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
    if (distancia < menor) {
      menor = distancia
      melhor = cor
    }
  }
  return melhor
}

export function formaPadrao(categoria: Categoria): Forma {
  if (categoria === 'cima') return 'top'
  if (categoria === 'baixo') return 'calca'
  return categoria
}

/** Ícone da peça, numa área de 48 x 48. */
export const ICONE: Record<Forma, string> = {
  top: 'M14 10 L20 8 Q24 12 28 8 L34 10 L42 18 L36 23 L34 20 L34 40 L14 40 L14 20 L12 23 L6 18 Z',
  saia: 'M15 8 H33 L41 40 H7 Z',
  midi: 'M16 6 H32 L42 44 H6 Z',
  calca: 'M14 6 H34 L36 42 H27 L24 18 L21 42 H12 Z',
  short: 'M12 10 H36 L40 32 H27 L24 22 L21 32 H8 Z',
  vestido: 'M18 5 L22 5 Q24 9 26 5 L30 5 L31 17 L40 43 H8 L17 17 Z',
  calcado: 'M6 16 H18 V24 L34 28 Q42 30 42 36 V38 H6 Z',
}

const demo = (
  n: number,
  nome: string,
  categoria: Categoria,
  forma: Forma,
  corHex: string,
  corNome: string,
  matiz: number,
  ocasiao: Ocasiao,
  extra: Partial<Peca> = {},
): Peca => ({
  id: `demo-${n}`,
  nome,
  categoria,
  forma,
  corHex,
  corNome,
  matiz,
  ocasiao,
  neutra: false,
  estampada: false,
  ...extra,
})

/** Closet de demonstração: as 12 peças do protótipo. */
export const PECAS_DEMO: Peca[] = [
  demo(1, 'Baby look rosa', 'cima', 'top', '#F29BB8', 'rosa', 340, 'casual'),
  demo(2, 'Regata branca', 'cima', 'top', '#FAFAFA', 'branco', 0, 'casual', { neutra: true }),
  demo(3, 'Cardigan lilás', 'cima', 'top', '#B9A3E3', 'lilás', 260, 'casual'),
  demo(4, 'Camisa xadrez amarela', 'cima', 'top', '#F2C94C', 'amarelo', 45, 'casual', {
    estampada: true,
    corEstampa: '#C0392B',
  }),
  demo(5, 'Top de cetim vermelho', 'cima', 'top', '#C8324B', 'vermelho', 350, 'festa'),
  demo(6, 'Blazer bege', 'cima', 'top', '#D9C3A0', 'bege', 35, 'trabalho', { neutra: true }),
  demo(7, 'Saia xadrez rosa', 'baixo', 'saia', '#E57FA4', 'rosa', 335, 'casual', {
    estampada: true,
    corEstampa: '#7A2048',
  }),
  demo(8, 'Calça jeans', 'baixo', 'calca', '#5B7DB1', 'jeans', 215, 'casual', { neutra: true }),
  demo(9, 'Saia plissada preta', 'baixo', 'saia', '#2A2630', 'preto', 0, 'festa', { neutra: true }),
  demo(10, 'Short verde-menta', 'baixo', 'short', '#9ED9B8', 'verde', 150, 'casual'),
  demo(11, 'Saia midi floral', 'baixo', 'midi', '#F3B16A', 'laranja', 30, 'casual', {
    estampada: true,
    corEstampa: '#D94F70',
  }),
  demo(12, 'Calça de alfaiataria cinza', 'baixo', 'calca', '#8A8A93', 'cinza', 0, 'trabalho', {
    neutra: true,
  }),
]
