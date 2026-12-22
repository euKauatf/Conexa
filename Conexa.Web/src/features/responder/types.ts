import type { EscalaNota, TipoPergunta } from '@/domain'

export interface PerguntaParaResponder {
  idPergunta: number
  texto: string
  tipo: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala?: EscalaNota
}

export interface FormularioParaResponder {
  titulo: string
  descricao?: string
  perguntas: PerguntaParaResponder[]
}

export type LinkDeResposta =
  | { situacao: 'aberto'; primeiroNome: string; dataLimite: string; formulario: FormularioParaResponder }
  | { situacao: 'respondido'; primeiroNome: string; dataResposta: string }
  | { situacao: 'encerrado'; primeiroNome: string; dataLimite: string }
  | { situacao: 'invalido' }

export interface RespostaDoEgresso {
  idPergunta: number
  indicesOpcoes?: number[]
  valorNumero?: number
  valorBooleano?: boolean
  valorTexto?: string
}

export type RascunhoRespostas = Record<number, RespostaDoEgresso>

export type ErrosRespostas = Record<number, string>
