import { diaDaqui, fimDoDia, PRAZO_MAXIMO } from './prazo'
import type { ErrosDisparo, NovoDisparo, RascunhoDisparo } from './types'

export const LIMITE_NOME = 80

type ResultadoValidacao = { valido: true; dados: NovoDisparo } | { valido: false; erros: ErrosDisparo }

function erroDoNome(nome: string): string | undefined {
  if (!nome) return 'Dê um nome ao disparo.'
  if (nome.length < 3) return 'Use pelo menos 3 caracteres.'
  if (nome.length > LIMITE_NOME) return `Use no máximo ${LIMITE_NOME} caracteres.`
}

function erroDoPrazo(prazo: string): string | undefined {
  if (!prazo || Number.isNaN(fimDoDia(prazo).getTime())) return 'Escolha até quando o egresso pode responder.'
  if (prazo < diaDaqui(1)) return 'O prazo precisa ser a partir de amanhã.'
  if (prazo > diaDaqui(PRAZO_MAXIMO)) return 'O prazo pode ser de no máximo 1 ano.'
}

export function validarDisparo(rascunho: RascunhoDisparo): ResultadoValidacao {
  const nome = rascunho.nome.trim()
  const { idFormulario, idsEtiquetas, prazo } = rascunho
  const erros: ErrosDisparo = {}

  const noNome = erroDoNome(nome)
  const noPrazo = erroDoPrazo(prazo)
  if (noNome) erros.nome = noNome
  if (idFormulario === undefined) erros.formulario = 'Escolha o formulário que vai ser enviado.'
  if (idsEtiquetas.length === 0) erros.etiquetas = 'Escolha pelo menos uma etiqueta para definir o público.'
  if (noPrazo) erros.prazo = noPrazo

  if (idFormulario === undefined || Object.keys(erros).length > 0) return { valido: false, erros }

  return { valido: true, dados: { nome, idFormulario, idsEtiquetas, dataLimite: fimDoDia(prazo).toISOString() } }
}
