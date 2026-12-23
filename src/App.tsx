import { ClosetProvider } from './hooks/useCloset.tsx'
import { useRota } from './hooks/useRota.ts'
import { Cadastro } from './pages/Cadastro.tsx'
import { Closet } from './pages/Closet.tsx'
import { CriarConta } from './pages/CriarConta.tsx'
import { Inicio } from './pages/Inicio.tsx'
import { Provador } from './pages/Provador.tsx'

function Pagina() {
  const rota = useRota()
  if (rota === '/conta') return <CriarConta />
  if (rota === '/closet') return <Closet />
  if (rota === '/provador') return <Provador />
  if (rota === '/cadastro') return <Cadastro key="nova" />
  if (rota.startsWith('/cadastro/')) {
    const id = decodeURIComponent(rota.slice('/cadastro/'.length))
    return <Cadastro key={id} id={id} />
  }
  return <Inicio />
}

export function App() {
  return (
    <ClosetProvider>
      <Pagina />
    </ClosetProvider>
  )
}
