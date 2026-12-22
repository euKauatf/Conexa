import type { Disparo } from '@/domain'
import type { EtiquetaOpcao } from '@/features/etiquetas/types'

export interface FormularioDisponivel {
  idFormulario: number
  titulo: string
  quantidadePerguntas: number
  minutosEstimados: number
  idsEtiquetas: number[]
  quantidadeDisparos: number
  ultimoDisparo?: string
}

export interface OpcoesDisparo {
  formularios: FormularioDisponivel[]
  etiquetas: EtiquetaOpcao[]
}

export interface EscolhaDePublico {
  idFormulario?: number
  idsEtiquetas: number[]
}

export interface PublicoPorCurso {
  idCurso: number
  nome: string
  quantidade: number
}

export interface PublicoDoDisparo {
  encaixados: number
  jaResponderam: number
  comLinkAberto: number
  vaoReceber: number
  porCurso: PublicoPorCurso[]
}

export interface NovoDisparo {
  nome: string
  idFormulario: number
  idsEtiquetas: number[]
  dataLimite: string
}

export interface DisparoCriadoInfo extends Disparo {
  idsEtiquetas: number[]
  quantidadeEnvios: number
}

export interface RascunhoDisparo {
  nome: string
  idFormulario?: number
  idsEtiquetas: number[]
  prazo: string
}

export type ErrosDisparo = Partial<Record<'nome' | 'formulario' | 'etiquetas' | 'prazo', string>>
