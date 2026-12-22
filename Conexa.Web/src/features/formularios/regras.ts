import { TipoPergunta } from '@/domain'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type { PerguntaDisponivel } from './types'

const SEGUNDOS_POR_TIPO: Record<TipoPergunta, number> = {
  [TipoPergunta.EscolhaUnica]: 15,
  [TipoPergunta.MultiplaEscolha]: 20,
  [TipoPergunta.Nota]: 10,
  [TipoPergunta.SimNao]: 8,
  [TipoPergunta.TextoLivre]: 60,
}

export function minutosEstimados(perguntas: Pick<PerguntaDisponivel, 'tipo'>[]): number {
  const segundos = perguntas.reduce((total, p) => total + SEGUNDOS_POR_TIPO[p.tipo], 0)
  return Math.max(1, Math.round(segundos / 60))
}

function chaveDoEnunciado(texto: string): string {
  return normalizar(textoSemFormatacao(texto)).replace(/[\s.?!]+$/, '')
}

export function mesmoEnunciado(a: string, b: string): boolean {
  return chaveDoEnunciado(a) === chaveDoEnunciado(b)
}

export function compartilhaEtiqueta(pergunta: PerguntaDisponivel, idsEtiquetas: number[]): boolean {
  return pergunta.idsEtiquetas.some((id) => idsEtiquetas.includes(id))
}
