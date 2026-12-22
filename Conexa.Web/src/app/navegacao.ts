import { ChartColumn, ClipboardList, GraduationCap, MessageCircleQuestionMark, Send, Tags, type LucideIcon } from 'lucide-react'
import type { CorEtiqueta } from '@/domain'

export interface Aba {
  caminho: string
  titulo: string
}

export interface Secao {
  caminho: string
  titulo: string
  icone: LucideIcon
  cor: CorEtiqueta
  abas: Aba[]
}

export const secoes: Secao[] = [
  {
    caminho: '/egressos',
    titulo: 'Egressos',
    icone: GraduationCap,
    cor: 6,
    abas: [{ caminho: '/egressos/lista', titulo: 'Lista' }],
  },
  {
    caminho: '/perguntas',
    titulo: 'Perguntas',
    icone: MessageCircleQuestionMark,
    cor: 8,
    abas: [
      { caminho: '/perguntas/lista', titulo: 'Lista' },
      { caminho: '/perguntas/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/formularios',
    titulo: 'Formulários',
    icone: ClipboardList,
    cor: 2,
    abas: [
      { caminho: '/formularios/lista', titulo: 'Lista' },
      { caminho: '/formularios/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/disparos',
    titulo: 'Disparos',
    icone: Send,
    cor: 4,
    abas: [
      { caminho: '/disparos/lista', titulo: 'Lista' },
      { caminho: '/disparos/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/etiquetas',
    titulo: 'Etiquetas',
    icone: Tags,
    cor: 7,
    abas: [
      { caminho: '/etiquetas/lista', titulo: 'Lista' },
      { caminho: '/etiquetas/criar', titulo: 'Criar' },
    ],
  },
  {
    caminho: '/resultados',
    titulo: 'Resultados',
    icone: ChartColumn,
    cor: 5,
    abas: [{ caminho: '/resultados', titulo: 'Formulários' }],
  },
]

export function secaoDoCaminho(caminho: string): Secao | undefined {
  return secoes.find((secao) => caminho.startsWith(secao.caminho))
}
