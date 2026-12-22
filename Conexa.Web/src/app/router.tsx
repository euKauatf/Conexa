import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { PaginaNaoEncontrada } from './erros/PaginaNaoEncontrada'
import { TelaComErro } from './erros/TelaComErro'
import { AppLayout } from './layout/AppLayout'
import { CriarDisparoPage } from '@/features/disparos/pages/CriarDisparoPage'
import { ListaEgressosPage } from '@/features/egressos/pages/ListaEgressosPage'
import { CriarEtiquetaPage } from '@/features/etiquetas/pages/CriarEtiquetaPage'
import { EditarEtiquetaPage } from '@/features/etiquetas/pages/EditarEtiquetaPage'
import { ListaEtiquetasPage } from '@/features/etiquetas/pages/ListaEtiquetasPage'
import { CriarPerguntaPage } from '@/features/perguntas/pages/CriarPerguntaPage'
import { EditarPerguntaPage } from '@/features/perguntas/pages/EditarPerguntaPage'
import { CriarFormularioPage } from '@/features/formularios/pages/CriarFormularioPage'
import { EditarFormularioPage } from '@/features/formularios/pages/EditarFormularioPage'
import { ListaFormulariosPage } from '@/features/formularios/pages/ListaFormulariosPage'
import { ListaPerguntasPage } from '@/features/perguntas/pages/ListaPerguntasPage'
import { PaginaDoEgresso } from '@/features/responder/components/PaginaDoEgresso'
import { ResponderPage } from '@/features/responder/pages/ResponderPage'
import { ListaResultadosPage } from '@/features/resultados/pages/ListaResultadosPage'
import { ResultadoFormularioPage } from '@/features/resultados/pages/ResultadoFormularioPage'
import { EmConstrucao } from '@/shared/components/EmConstrucao'

const telas: RouteObject[] = [
  { index: true, element: <Navigate to="/egressos" replace /> },
  {
    path: 'egressos',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <ListaEgressosPage /> },
    ],
  },
  {
    path: 'perguntas',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <ListaPerguntasPage /> },
      { path: 'criar', element: <CriarPerguntaPage /> },
      { path: ':id/editar', element: <EditarPerguntaPage /> },
    ],
  },
  {
    path: 'formularios',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <ListaFormulariosPage /> },
      { path: 'criar', element: <CriarFormularioPage /> },
      { path: ':id/editar', element: <EditarFormularioPage /> },
    ],
  },
  {
    path: 'disparos',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <EmConstrucao titulo="Lista de disparos" /> },
      { path: 'criar', element: <CriarDisparoPage /> },
    ],
  },
  {
    path: 'etiquetas',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <ListaEtiquetasPage /> },
      { path: 'criar', element: <CriarEtiquetaPage /> },
      { path: ':id/editar', element: <EditarEtiquetaPage /> },
    ],
  },
  {
    path: 'resultados',
    children: [
      { index: true, element: <Navigate to="lista" replace /> },
      { path: 'lista', element: <ListaResultadosPage /> },
      { path: ':id', element: <ResultadoFormularioPage /> },
    ],
  },
  { path: '*', element: <PaginaNaoEncontrada /> },
]

const erroDoEgresso = (
  <PaginaDoEgresso aba="Aviso" cor="var(--color-pasta-100)">
    <TelaComErro orientacao="Recarregue a página. O que você já respondeu neste aparelho continua guardado." />
  </PaginaDoEgresso>
)

export const router = createBrowserRouter([
  { path: '/responder/:codigo', element: <ResponderPage />, errorElement: erroDoEgresso },
  { path: '/responder/*', element: <ResponderPage />, errorElement: erroDoEgresso },
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <TelaComErro orientacao="Recarregue a página para continuar." />,
    children: [
      {
        errorElement: <TelaComErro orientacao="Recarregue a página ou escolha outra seção no menu." />,
        children: telas,
      },
    ],
  },
])
