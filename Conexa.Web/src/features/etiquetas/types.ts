import type { CorEtiqueta, Etiqueta, FormularioResumo, PerguntaResumo, Situacao, TipoEtiqueta } from '@/domain'
import type { IntervaloDeDatas } from '@/shared/utils/datas'

export type NovaEtiqueta = Omit<Etiqueta, 'idEtiqueta' | 'dataCriacao'>

export interface RascunhoEtiqueta {
  titulo: string
  tipo?: TipoEtiqueta
  cor: CorEtiqueta
  idsCursos: number[]
  descricao: string
  idsFormularios: number[]
  idsPerguntas: number[]
  periodosLetivos: string[]
  situacoes: Situacao[]
}

export type ErrosEtiqueta = Partial<Record<keyof RascunhoEtiqueta, string>>

export interface EtiquetaOpcao {
  idEtiqueta: number
  titulo: string
  cor: CorEtiqueta
  tipo: TipoEtiqueta
  nomesCursos: string[]
}

export interface CursoOpcao {
  idCurso: number
  nome: string
}

export interface PerguntaOpcao extends PerguntaResumo {
  ativa: boolean
}

export interface OpcoesEtiqueta {
  cursos: CursoOpcao[]
  periodosLetivos: string[]
  formularios: FormularioResumo[]
  perguntas: PerguntaOpcao[]
}

export type FiltroUso = 'qualquer' | 'com' | 'sem'

export type FaixaEgressos = 'qualquer' | 'nenhum' | 'ate5' | 'de6a10' | 'mais10'

export interface FiltroEtiquetas {
  busca: string
  tipo?: TipoEtiqueta
  idCurso?: number
  perguntas: FiltroUso
  formularios: FiltroUso
  disparos: FiltroUso
  egressos: FaixaEgressos
  situacao?: Situacao
  periodoLetivo?: string
  ultimoDisparo?: IntervaloDeDatas
  criacao?: IntervaloDeDatas
}

export interface EtiquetaResumo extends Etiqueta {
  nomesCursos: string[]
  usosEmPerguntas: number
  usosEmFormularios: number
  usosEmDisparos: number
  quantidadeEgressos: number
  ultimoDisparo?: string
}

export interface ResumoEtiquetas {
  total: number
  totalGeral: number
  genericas: number
  especificas: number
  semUso: number
}

export interface EtiquetaEdicao extends Etiqueta {
  usosEmDisparos: number
}
