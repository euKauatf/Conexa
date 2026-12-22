import { TipoPergunta } from '@/domain'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { temOpcoes } from './regras'
import type { ErrosPergunta, NovaPergunta, RascunhoPergunta } from './types'

export const LIMITE_TEXTO = 500
export const LIMITE_OPCAO = 120
export const LIMITE_OPCOES = 15

type ResultadoValidacao = { valido: true; dados: NovaPergunta } | { valido: false; erros: ErrosPergunta }

function validarOpcoes(opcoes: string[]): string | undefined {
  const preenchidas = opcoes.map((o) => o.trim()).filter(Boolean)
  if (preenchidas.length < 2) return 'Escreva pelo menos duas opções.'
  if (preenchidas.some((o) => o.length > LIMITE_OPCAO)) return `Cada opção pode ter no máximo ${LIMITE_OPCAO} caracteres.`
  const normalizadas = preenchidas.map(normalizar)
  if (new Set(normalizadas).size !== normalizadas.length) return 'Há opções repetidas.'
  return undefined
}

export function validarPergunta(rascunho: RascunhoPergunta): ResultadoValidacao {
  const erros: ErrosPergunta = {}
  const texto = rascunho.texto.trim()
  const textoLimpo = textoSemFormatacao(texto).trim()

  if (!textoLimpo) erros.texto = 'Escreva o enunciado da pergunta.'
  else if (textoLimpo.length < 5) erros.texto = 'Use pelo menos 5 caracteres.'
  else if (texto.length > LIMITE_TEXTO) erros.texto = `Use no máximo ${LIMITE_TEXTO} caracteres.`

  if (rascunho.tipo === undefined) erros.tipo = 'Escolha como o egresso vai responder.'

  if (temOpcoes(rascunho.tipo)) {
    const erroOpcoes = validarOpcoes(rascunho.opcoes)
    if (erroOpcoes) erros.opcoes = erroOpcoes
  }

  if (rascunho.tipo === TipoPergunta.Nota && rascunho.escala.minimo >= rascunho.escala.maximo) {
    erros.escala = 'O fim da escala precisa ser maior que o começo.'
  }

  if (Object.keys(erros).length > 0 || rascunho.tipo === undefined) return { valido: false, erros }

  return {
    valido: true,
    dados: {
      texto,
      tipo: rascunho.tipo,
      obrigatoria: rascunho.obrigatoria,
      opcoes: temOpcoes(rascunho.tipo) ? rascunho.opcoes.map((o) => o.trim()).filter(Boolean) : [],
      escala:
        rascunho.tipo === TipoPergunta.Nota
          ? { ...rascunho.escala, rotuloMinimo: rascunho.escala.rotuloMinimo.trim(), rotuloMaximo: rascunho.escala.rotuloMaximo.trim() }
          : undefined,
      idsEtiquetas: rascunho.idsEtiquetas,
    },
  }
}
