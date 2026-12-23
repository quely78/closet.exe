import type { Par, Ponto, Pose } from '../domain/roupaNaFoto.ts'

// MediaPipe Pose: acha ombros, quadris e pernas na foto. Roda no navegador;
// a foto não é enviada a lugar nenhum. Só o programa e o modelo são baixados.
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm'
const MODELO =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

// Números dos pontos no MediaPipe (esquerdo, direito, do ponto de vista da pessoa).
const OMBROS = [11, 12]
const COTOVELOS = [13, 14]
const QUADRIS = [23, 24]
const JOELHOS = [25, 26]
const TORNOZELOS = [27, 28]
const VISIBILIDADE_MINIMA = 0.5

async function criarDetector() {
  const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
  const arquivos = await FilesetResolver.forVisionTasks(WASM)
  return PoseLandmarker.createFromOptions(arquivos, {
    baseOptions: { modelAssetPath: MODELO },
    runningMode: 'IMAGE',
    numPoses: 1,
  })
}

let detector: ReturnType<typeof criarDetector> | undefined

/**
 * Acha a pose na foto. Devolve undefined quando não aparece uma pessoa de
 * corpo inteiro (ombros, quadris, joelhos e tornozelos visíveis).
 */
export async function detectarPose(foto: HTMLCanvasElement): Promise<Pose | undefined> {
  detector ??= criarDetector()
  let pronto
  try {
    pronto = await detector
  } catch (erro) {
    detector = undefined // deixa tentar de novo, ex.: se a internet caiu
    throw erro
  }

  const pontos = pronto.detect(foto).landmarks[0]
  if (!pontos) return undefined

  const par = (indices: number[], obrigatorio: boolean): Par | undefined => {
    const achados = indices.map((i) => pontos[i])
    if (obrigatorio && achados.some((a) => (a.visibility ?? 1) < VISIBILIDADE_MINIMA)) {
      return undefined
    }
    const emPixels: Ponto[] = achados
      .map((a) => ({ x: a.x * foto.width, y: a.y * foto.height }))
      .sort((a, b) => a.x - b.x)
    return [emPixels[0], emPixels[1]]
  }

  const ombros = par(OMBROS, true)
  const quadris = par(QUADRIS, true)
  const joelhos = par(JOELHOS, true)
  const tornozelos = par(TORNOZELOS, true)
  const cotovelos = par(COTOVELOS, false)
  if (!ombros || !quadris || !joelhos || !tornozelos || !cotovelos) return undefined
  return { ombros, cotovelos, quadris, joelhos, tornozelos }
}
