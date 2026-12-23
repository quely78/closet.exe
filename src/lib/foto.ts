const LADO_MAXIMO = 480

export interface FotoLida {
  /** Foto reduzida, em JPEG, como data URL. */
  dataUrl: string
  /** Cor média do miolo da foto, onde a peça costuma estar. */
  corHex: string
}

/** Reduz a foto escolhida e mede a cor do centro dela. */
export async function lerFoto(arquivo: File): Promise<FotoLida> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const largura = Math.max(1, Math.round(imagem.width * escala))
  const altura = Math.max(1, Math.round(imagem.height * escala))

  const tela = document.createElement('canvas')
  tela.width = largura
  tela.height = altura
  const ctx = tela.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Este navegador não conseguiu abrir a foto.')
  ctx.drawImage(imagem, 0, 0, largura, altura)
  imagem.close()

  const x = Math.floor(largura * 0.35)
  const y = Math.floor(altura * 0.35)
  const w = Math.max(1, Math.floor(largura * 0.3))
  const h = Math.max(1, Math.floor(altura * 0.3))
  const { data } = ctx.getImageData(x, y, w, h)
  let r = 0
  let g = 0
  let b = 0
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
  }
  const pontos = data.length / 4
  const hex = (soma: number) =>
    Math.round(soma / pontos)
      .toString(16)
      .padStart(2, '0')

  return {
    dataUrl: tela.toDataURL('image/jpeg', 0.82),
    corHex: `#${hex(r)}${hex(g)}${hex(b)}`,
  }
}

const LADO_MAXIMO_CORPO = 900

export interface FotoCorpoLida {
  dataUrl: string
  largura: number
  altura: number
  /** A foto já reduzida, para procurar a pose nela. */
  tela: HTMLCanvasElement
}

/** Reduz a foto de corpo inteiro para guardar e para achar a pose. */
export async function lerFotoCorpo(arquivo: File): Promise<FotoCorpoLida> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, LADO_MAXIMO_CORPO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.max(1, Math.round(imagem.width * escala))
  tela.height = Math.max(1, Math.round(imagem.height * escala))
  const ctx = tela.getContext('2d')
  if (!ctx) throw new Error('Este navegador não conseguiu abrir a foto.')
  ctx.drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()
  return {
    dataUrl: tela.toDataURL('image/jpeg', 0.85),
    largura: tela.width,
    altura: tela.height,
    tela,
  }
}
