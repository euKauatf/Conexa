import type { MotivoDesligamento, StatusFormulario, TipoPergunta } from './enums'

export interface OpcaoPergunta {
  idOpcao: number
  idPergunta: number
  texto: string
  ordem: number
  exigeDetalhe: boolean
  motivoDesligamento?: MotivoDesligamento
}

export interface Pergunta {
  idPergunta: number
  idFormulario: number
  texto: string
  tipo: TipoPergunta
  ordem: number
  obrigatoria: boolean
  opcoes: OpcaoPergunta[]
}

export interface Formulario {
  idFormulario: number
  titulo: string
  descricao: string
  status: StatusFormulario
  dataCriacao: string
  perguntas: Pergunta[]
}

export interface FormularioResumo {
  idFormulario: number
  titulo: string
  status: StatusFormulario
  quantidadePerguntas: number
}

export interface FormularioDoBanco extends FormularioResumo {
  descricao?: string
  dataCriacao: string
}

export interface PerguntaResumo {
  idPergunta: number
  texto: string
  tipo: TipoPergunta
}

export interface EscalaNota {
  minimo: number
  maximo: number
  rotuloMinimo: string
  rotuloMaximo: string
}

export interface PerguntaDoBanco extends PerguntaResumo {
  ativa: boolean
  obrigatoria: boolean
  opcoes: string[]
  escala?: EscalaNota
  dataCriacao: string
}
