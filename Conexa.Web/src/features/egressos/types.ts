import type { CorEtiqueta, Escolaridade, Situacao, StatusEnvio, Turno, Unidade } from '@/domain'
import type { IntervaloDeDatas } from '@/shared/utils/datas'

export type StatusContato = 'semContato' | 'aguardando' | 'respondeu'

export interface EgressoResumo {
  idPessoa: number
  nome: string
  matricula: string
  curso: string
  escolaridade: Escolaridade
  periodoLetivo: string
  situacao: Situacao
  contato: StatusContato
  formulariosRecebidos: number
  formulariosRespondidos: number
  dataUltimoEnvio?: string
}

export interface FiltroEgressos {
  busca: string
  idCurso?: number
  periodoDe?: string
  periodoAte?: string
  situacoes: Situacao[]
  idEtiqueta?: number
  contato?: StatusContato
  unidade?: Unidade
  turno?: Turno
  escolaridade?: Escolaridade
  idDisparo?: number
  ultimoEnvio?: IntervaloDeDatas
}

export interface ResumoEgressos {
  total: number
  totalGeral: number
  porSituacao: Record<Situacao, number>
}

export interface EtiquetaDoEgresso {
  idEtiqueta: number
  titulo: string
  cor: CorEtiqueta
}

export interface OpcoesEgressos {
  cursos: { idCurso: number; nome: string }[]
  periodosLetivos: string[]
  etiquetas: EtiquetaDoEgresso[]
  disparos: { idDisparo: number; nome: string }[]
}

export interface EnvioDoEgresso {
  idEnvio: number
  codigo: string
  disparo: string
  formulario: string
  status: StatusEnvio
  dataEnvio?: string
  dataLimite: string
  dataResposta?: string
}

export interface FichaEgresso {
  idPessoa: number
  nome: string
  matricula: string
  email: string
  telefone: string
  situacao: Situacao
  contato: StatusContato
  curso: { nome: string; escolaridade: Escolaridade; unidade: Unidade; turno: Turno }
  turma: { periodo: number; periodoLetivo: string }
  etiquetas: EtiquetaDoEgresso[]
  envios: EnvioDoEgresso[]
}
