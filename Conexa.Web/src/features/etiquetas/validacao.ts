import type { ErrosEtiqueta, NovaEtiqueta, RascunhoEtiqueta } from './types'

export const LIMITE_TITULO = 60
export const LIMITE_DESCRICAO = 280

export function limparTitulo(titulo: string): string {
  return titulo.trim().replace(/\s+/g, ' ')
}

type ResultadoValidacao = { valido: true; dados: NovaEtiqueta } | { valido: false; erros: ErrosEtiqueta }

export function validarEtiqueta(rascunho: RascunhoEtiqueta): ResultadoValidacao {
  const erros: ErrosEtiqueta = {}
  const titulo = limparTitulo(rascunho.titulo)
  const descricao = rascunho.descricao.trim()

  if (!titulo) erros.titulo = 'Dê um título para a etiqueta.'
  else if (titulo.length < 3) erros.titulo = 'Use pelo menos 3 caracteres.'
  else if (titulo.length > LIMITE_TITULO) erros.titulo = `Use no máximo ${LIMITE_TITULO} caracteres.`

  if (rascunho.tipo === undefined) erros.tipo = 'Escolha se a etiqueta é genérica ou específica.'

  if (rascunho.situacoes.length === 0) erros.situacoes = 'Escolha pelo menos uma situação.'

  if (descricao.length > LIMITE_DESCRICAO) erros.descricao = `Use no máximo ${LIMITE_DESCRICAO} caracteres.`

  if (Object.keys(erros).length > 0 || rascunho.tipo === undefined) return { valido: false, erros }

  return {
    valido: true,
    dados: {
      titulo,
      tipo: rascunho.tipo,
      cor: rascunho.cor,
      idsCursos: rascunho.idsCursos,
      descricao: descricao || undefined,
      idsFormularios: rascunho.idsFormularios,
      idsPerguntas: rascunho.idsPerguntas,
      periodosLetivos: rascunho.periodosLetivos,
      situacoes: rascunho.situacoes,
    },
  }
}
