import type { EscalaNota, StatusFormulario, TipoPergunta } from '@/domain'
import type { IntervaloDeDatas } from '@/shared/utils/datas'

export const MINIMO_PESSOAS_VISIVEIS = 5

export type Protecao = 'nenhuma' | 'poucasPessoas' | 'diferencaReveladora'

export interface ResultadoItem {
  idFormulario: number
  titulo: string
  status: StatusFormulario
  quantidadeDisparos: number
  entregues: number
  respondidos: number
  pessoas: number
  ultimoDisparo: string
  prazoFinal: string
  recebendoRespostas: boolean
}

export type Coleta = 'aberta' | 'encerrada'

export type FaixaTaxa = 'ate25' | 'de25a50' | 'mais50'

export interface FiltroListaResultados {
  busca: string
  status?: StatusFormulario
  coleta?: Coleta
  taxa?: FaixaTaxa
  ultimoDisparo?: IntervaloDeDatas
}

export interface FiltroResultado {
  idDisparo?: number
  idCurso?: number
}

export interface Participacao {
  enviados: number
  entregues: number
  naoEntregues: number
  respondidos: number
  pessoas: number
}

export interface ContagemDeResposta {
  rotulo: string
  quantidade: number
}

export interface ResultadoPergunta {
  idPergunta: number
  texto: string
  tipo: TipoPergunta
  obrigatoria: boolean
  respondidas: number
  protecao: Protecao
  contagens: ContagemDeResposta[]
  escala?: EscalaNota
  media?: number
  textos: string[]
}

export interface ResultadoFormulario {
  idFormulario: number
  titulo: string
  status: StatusFormulario
  opcoes: {
    disparos: { idDisparo: number; nome: string }[]
    cursos: { idCurso: number; nome: string }[]
  }
  participacao: Participacao
  protecao: Protecao
  perguntas: ResultadoPergunta[]
}

export interface TabelaAnonima {
  colunas: string[]
  linhas: string[][]
}
