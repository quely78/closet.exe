import type { Forma } from './pecas.ts'

export interface Ponto {
  x: number
  y: number
}

/** Par de pontos do corpo: [o da esquerda da foto, o da direita da foto], em pixels. */
export type Par = [Ponto, Ponto]

/** Pontos do corpo achados na foto de corpo inteiro. */
export interface Pose {
  ombros: Par
  cotovelos: Par
  quadris: Par
  joelhos: Par
  tornozelos: Par
}

const entre = (a: Ponto, b: Ponto, t: number): Ponto => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
})

const n = (v: number) => Math.round(v * 10) / 10
const p = (ponto: Ponto, dx = 0, dy = 0) => `${n(ponto.x + dx)} ${n(ponto.y + dy)}`

/** Largura entre os ombros: a régua para todas as outras medidas. */
export function larguraDosOmbros(pose: Pose): number {
  return Math.max(1, pose.ombros[1].x - pose.ombros[0].x)
}

// Os pontos do quadril ficam no meio de cada coxa; a roupa vai um pouco além.
function folgaDoQuadril(pose: Pose): number {
  const quadril = pose.quadris[1].x - pose.quadris[0].x
  return Math.max(quadril * 0.38, larguraDosOmbros(pose) * 0.14)
}

/** Contorno de uma blusa de manga curta sobre o tronco da pessoa. */
export function contornoDeCima(pose: Pose): string {
  const [oe, od] = pose.ombros
  const [ce, cd] = pose.cotovelos
  const [qe, qd] = pose.quadris
  const w = larguraDosOmbros(pose)
  const tronco = Math.max(1, (qe.y + qd.y) / 2 - (oe.y + od.y) / 2)
  const folga = folgaDoQuadril(pose)
  const meio = entre(oe, od, 0.5)
  const mangaE = entre(oe, ce, 0.5)
  const mangaD = entre(od, cd, 0.5)

  return [
    `M${p(meio, -w * 0.2, -w * 0.12)}`,
    `Q${p(meio, 0, w * 0.06)} ${p(meio, w * 0.2, -w * 0.12)}`,
    `L${p(od, w * 0.16, -w * 0.06)}`,
    `L${p(mangaD, w * 0.17, 0)}`,
    `L${p(mangaD, -w * 0.1, w * 0.08)}`,
    `L${p(od, -w * 0.02, w * 0.36)}`,
    `L${p(qd, folga, tronco * 0.06)}`,
    `L${p(qe, -folga, tronco * 0.06)}`,
    `L${p(oe, w * 0.02, w * 0.36)}`,
    `L${p(mangaE, w * 0.1, w * 0.08)}`,
    `L${p(mangaE, -w * 0.17, 0)}`,
    `L${p(oe, -w * 0.16, -w * 0.06)}`,
    'Z',
  ].join(' ')
}

/** Contorno da peça de baixo (saia, saia midi, calça ou short) sobre as pernas. */
export function contornoDeBaixo(pose: Pose, forma: Forma): string {
  const [oe, od] = pose.ombros
  const [qe, qd] = pose.quadris
  const [je, jd] = pose.joelhos
  const [te, td] = pose.tornozelos
  const w = larguraDosOmbros(pose)
  const tronco = Math.max(1, (qe.y + qd.y) / 2 - (oe.y + od.y) / 2)
  const folga = folgaDoQuadril(pose)
  const cos = -tronco * 0.12
  const cintura = `M${p(qe, -folga, cos)} L${p(qd, folga, cos)}`

  if (forma === 'saia' || forma === 'midi') {
    const barraE = forma === 'saia' ? entre(qe, je, 0.75) : entre(je, te, 0.45)
    const barraD = forma === 'saia' ? entre(qd, jd, 0.75) : entre(jd, td, 0.45)
    const y = Math.max(barraE.y, barraD.y)
    const roda = folga + w * (forma === 'saia' ? 0.2 : 0.3)
    return `${cintura} L${n(Math.max(barraD.x, qd.x) + roda)} ${n(y)} L${n(Math.min(barraE.x, qe.x) - roda)} ${n(y)} Z`
  }

  // calça e short: uma perna para cada lado; a calça passa pelo joelho até o tornozelo,
  // o short vai até o meio da coxa
  const curto = forma === 'short'
  const fimE = curto ? entre(qe, je, 0.45) : te
  const fimD = curto ? entre(qd, jd, 0.45) : td
  const fora = curto ? folga * 1.05 : w * 0.16
  const dentro = curto ? folga * 0.75 : w * 0.13
  const gancho = entre(entre(qe, qd, 0.5), entre(je, jd, 0.5), curto ? 0.22 : 0.28)
  return [
    cintura,
    ...(curto ? [] : [`L${p(jd, w * 0.2, 0)}`]),
    `L${p(fimD, fora, 0)}`,
    `L${p(fimD, -dentro, 0)}`,
    ...(curto ? [] : [`L${p(jd, -w * 0.17, 0)}`]),
    `L${p(gancho)}`,
    ...(curto ? [] : [`L${p(je, w * 0.17, 0)}`]),
    `L${p(fimE, dentro, 0)}`,
    `L${p(fimE, -fora, 0)}`,
    ...(curto ? [] : [`L${p(je, -w * 0.2, 0)}`]),
    'Z',
  ].join(' ')
}
