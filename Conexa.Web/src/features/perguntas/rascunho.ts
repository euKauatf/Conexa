import type { PerguntaCriadaInfo, RascunhoPergunta } from './types'

export const RASCUNHO_PERGUNTA_VAZIO: RascunhoPergunta = {
  texto: '',
  obrigatoria: true,
  opcoes: ['', ''],
  escala: { minimo: 1, maximo: 5, rotuloMinimo: '', rotuloMaximo: '' },
  idsEtiquetas: [],
}

export function rascunhoDaPergunta(pergunta: PerguntaCriadaInfo): RascunhoPergunta {
  return {
    texto: pergunta.texto,
    tipo: pergunta.tipo,
    obrigatoria: pergunta.obrigatoria,
    opcoes: pergunta.opcoes.length ? [...pergunta.opcoes] : [...RASCUNHO_PERGUNTA_VAZIO.opcoes],
    escala: pergunta.escala ? { ...pergunta.escala } : { ...RASCUNHO_PERGUNTA_VAZIO.escala },
    idsEtiquetas: [...pergunta.idsEtiquetas],
  }
}
