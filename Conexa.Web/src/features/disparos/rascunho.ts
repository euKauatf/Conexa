import { diaDaqui, PRAZO_PADRAO } from './prazo'
import type { RascunhoDisparo } from './types'

export function criarRascunhoDisparo(): RascunhoDisparo {
  return { nome: '', idFormulario: undefined, idsEtiquetas: [], prazo: diaDaqui(PRAZO_PADRAO) }
}
