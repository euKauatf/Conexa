import { TipoPergunta } from '@/domain'
import type { NovaPergunta } from './types'

export const TIPOS_COM_OPCOES: TipoPergunta[] = [TipoPergunta.EscolhaUnica, TipoPergunta.MultiplaEscolha]

export function temOpcoes(tipo?: TipoPergunta): boolean {
  return tipo !== undefined && TIPOS_COM_OPCOES.includes(tipo)
}

type ConteudoDaPergunta = Omit<NovaPergunta, 'idsEtiquetas'>

export function mesmoConteudo(a: ConteudoDaPergunta, b: ConteudoDaPergunta): boolean {
  return (
    a.texto === b.texto &&
    a.tipo === b.tipo &&
    a.obrigatoria === b.obrigatoria &&
    JSON.stringify(a.opcoes) === JSON.stringify(b.opcoes) &&
    JSON.stringify(a.escala ?? null) === JSON.stringify(b.escala ?? null)
  )
}
