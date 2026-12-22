import type { Etiqueta } from '@/domain'
import type { RascunhoEtiqueta } from './types'

export const RASCUNHO_ETIQUETA_VAZIO: RascunhoEtiqueta = {
  titulo: '',
  cor: 6,
  descricao: '',
  idsCursos: [],
  idsFormularios: [],
  idsPerguntas: [],
  periodosLetivos: [],
  situacoes: [],
}

function assinatura(rascunho: RascunhoEtiqueta): string {
  return JSON.stringify(rascunho, (_, valor) => (Array.isArray(valor) ? [...valor].sort() : valor))
}

export function rascunhoMudou(atual: RascunhoEtiqueta, inicial: RascunhoEtiqueta): boolean {
  return assinatura(atual) !== assinatura(inicial)
}

export function rascunhoDaEtiqueta(etiqueta: Etiqueta): RascunhoEtiqueta {
  return {
    titulo: etiqueta.titulo,
    tipo: etiqueta.tipo,
    cor: etiqueta.cor,
    descricao: etiqueta.descricao ?? '',
    idsCursos: [...etiqueta.idsCursos],
    idsFormularios: [...etiqueta.idsFormularios],
    idsPerguntas: [...etiqueta.idsPerguntas],
    periodosLetivos: [...etiqueta.periodosLetivos],
    situacoes: [...etiqueta.situacoes],
  }
}
