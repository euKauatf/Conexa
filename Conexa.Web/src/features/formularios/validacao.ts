import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { StatusFormulario } from '@/domain'
import type { ErrosFormulario, NovoFormulario, RascunhoFormulario } from './types'

export const LIMITE_TITULO = 120
export const LIMITE_DESCRICAO = 1000
export const LIMITE_PERGUNTAS = 40

type ResultadoValidacao = { valido: true; dados: Omit<NovoFormulario, 'status'> } | { valido: false; erros: ErrosFormulario }

export function validarFormulario(rascunho: RascunhoFormulario, status: StatusFormulario): ResultadoValidacao {
  const erros: ErrosFormulario = {}
  const titulo = rascunho.titulo.trim()
  const descricao = rascunho.descricao.trim()

  if (!titulo) erros.titulo = 'Dê um título ao formulário.'
  else if (titulo.length < 3) erros.titulo = 'Use pelo menos 3 caracteres.'
  else if (titulo.length > LIMITE_TITULO) erros.titulo = `Use no máximo ${LIMITE_TITULO} caracteres.`

  if (descricao.length > LIMITE_DESCRICAO) erros.descricao = `Use no máximo ${LIMITE_DESCRICAO} caracteres.`

  if (rascunho.idsPerguntas.length === 0 && status !== StatusFormulario.Rascunho) {
    erros.perguntas = 'Adicione pelo menos uma pergunta antes de publicar.'
  } else if (rascunho.idsPerguntas.length > LIMITE_PERGUNTAS) {
    erros.perguntas = `Use no máximo ${LIMITE_PERGUNTAS} perguntas.`
  }

  if (Object.keys(erros).length > 0) return { valido: false, erros }

  return {
    valido: true,
    dados: {
      titulo,
      descricao: textoSemFormatacao(descricao).trim() ? descricao : undefined,
      idsPerguntas: rascunho.idsPerguntas,
      idsEtiquetas: rascunho.idsEtiquetas,
    },
  }
}

