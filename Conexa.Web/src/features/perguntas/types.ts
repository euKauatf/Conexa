import type { EscalaNota, PerguntaDoBanco, PerguntaResumo, TipoPergunta } from '@/domain'
import type { EtiquetaOpcao } from '@/features/etiquetas/types'

export type { EscalaNota } from '@/domain'
export type { EtiquetaOpcao } from '@/features/etiquetas/types'

export interface NovaPergunta {
  texto: string
  tipo: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala?: EscalaNota
  idsEtiquetas: number[]
}

export interface PerguntaCriadaInfo extends NovaPergunta {
  idPergunta: number
}

export interface RascunhoPergunta {
  texto: string
  tipo?: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala: EscalaNota
  idsEtiquetas: number[]
}

export type ErrosPergunta = Partial<Record<keyof RascunhoPergunta, string>>

export interface OpcoesPergunta {
  etiquetas: EtiquetaOpcao[]
  perguntas: PerguntaResumo[]
}

export type FaixaUsos = 'qualquer' | 'nenhum' | 'de1a2' | 'mais3'

export type SituacaoPergunta = 'ativas' | 'desativadas'

export interface FiltroPerguntas {
  busca: string
  situacao: SituacaoPergunta
  tipos: TipoPergunta[]
  idsEtiquetas: number[]
  usos: FaixaUsos
}

export interface PerguntaItem extends PerguntaDoBanco {
  etiquetas: EtiquetaOpcao[]
  usosEmFormularios: number
}

export interface ResumoPerguntas {
  total: number
  totalGeral: number
  porTipo: Record<TipoPergunta, number>
  semUso: number
}

export interface FormularioDaPergunta {
  idFormulario: number
  titulo: string
  disparado: boolean
}

export interface PerguntaEdicao extends PerguntaCriadaInfo {
  ativa: boolean
  formularios: FormularioDaPergunta[]
}
