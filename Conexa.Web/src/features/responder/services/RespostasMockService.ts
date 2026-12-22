import { StatusEnvio, StatusFormulario, TipoPergunta } from '@/domain'
import { envios, formularioPerguntas, formularios, perguntas, pessoas, respostas } from '@/mocks/db'
import { simularAtraso } from '@/mocks/utils'
import { ErroDeRegra } from '@/shared/utils/erros'
import type { LinkDeResposta, PerguntaParaResponder, RespostaDoEgresso } from '../types'
import { estaRespondida } from '../validacao'
import type { RespostasService } from './RespostasService'

function perguntasDoFormulario(idFormulario: number): PerguntaParaResponder[] {
  return formularioPerguntas
    .filter((f) => f.idFormulario === idFormulario)
    .map((f) => perguntas.find((p) => p.idPergunta === f.idPergunta))
    .filter((p) => p !== undefined)
    .map(({ idPergunta, texto, tipo, obrigatoria, opcoes, escala }) => ({ idPergunta, texto, tipo, obrigatoria, opcoes, escala }))
}

function respostaCoerente(pergunta: PerguntaParaResponder, resposta: RespostaDoEgresso): boolean {
  switch (pergunta.tipo) {
    case TipoPergunta.EscolhaUnica:
    case TipoPergunta.MultiplaEscolha: {
      const indices = resposta.indicesOpcoes ?? []
      const dentro = indices.every((i) => Number.isInteger(i) && i >= 0 && i < pergunta.opcoes.length)
      return dentro && (pergunta.tipo === TipoPergunta.MultiplaEscolha || indices.length === 1)
    }
    case TipoPergunta.Nota: {
      const nota = resposta.valorNumero
      const escala = pergunta.escala
      return escala !== undefined && nota !== undefined && Number.isInteger(nota) && nota >= escala.minimo && nota <= escala.maximo
    }
    case TipoPergunta.SimNao:
      return typeof resposta.valorBooleano === 'boolean'
    default:
      return typeof resposta.valorTexto === 'string' && resposta.valorTexto.length <= 2000
  }
}

export class RespostasMockService implements RespostasService {
  async abrirLink(codigo: string): Promise<LinkDeResposta> {
    await simularAtraso(500)
    const envio = envios.find((e) => e.codigo === codigo)
    const formulario = envio && formularios.find((f) => f.idFormulario === envio.idFormulario)
    const pessoa = envio && pessoas.find((p) => p.idPessoa === envio.idPessoa)
    if (!envio || !formulario || !pessoa) return { situacao: 'invalido' }

    const primeiroNome = pessoa.nome.split(' ')[0]
    if (envio.status === StatusEnvio.Respondido) {
      return { situacao: 'respondido', primeiroNome, dataResposta: envio.dataResposta ?? new Date().toISOString() }
    }
    if (new Date(envio.dataExpiracao) < new Date() || formulario.status === StatusFormulario.Rascunho) {
      return { situacao: 'encerrado', primeiroNome, dataLimite: envio.dataExpiracao }
    }

    return {
      situacao: 'aberto',
      primeiroNome,
      dataLimite: envio.dataExpiracao,
      formulario: { titulo: formulario.titulo, descricao: formulario.descricao, perguntas: perguntasDoFormulario(formulario.idFormulario) },
    }
  }

  async enviar(codigo: string, enviadas: RespostaDoEgresso[]): Promise<void> {
    await simularAtraso(800)
    const envio = envios.find((e) => e.codigo === codigo)
    if (!envio) throw new ErroDeRegra('Esse link não existe.')
    if (envio.status === StatusEnvio.Respondido) throw new ErroDeRegra('Esse formulário já foi respondido por este link.')
    if (new Date(envio.dataExpiracao) < new Date()) throw new ErroDeRegra('O prazo para responder terminou.')

    const doFormulario = perguntasDoFormulario(envio.idFormulario)
    for (const pergunta of doFormulario) {
      const resposta = enviadas.find((r) => r.idPergunta === pergunta.idPergunta)
      if (pergunta.obrigatoria && !estaRespondida(pergunta, resposta)) throw new ErroDeRegra('Faltam respostas obrigatórias.')
      if (resposta && !respostaCoerente(pergunta, resposta)) throw new ErroDeRegra('Uma das respostas não é válida.')
    }
    if (enviadas.some((r) => !doFormulario.some((p) => p.idPergunta === r.idPergunta))) {
      throw new ErroDeRegra('Uma das respostas não é deste formulário.')
    }

    let proximoId = Math.max(0, ...respostas.map((r) => r.idResposta)) + 1
    for (const resposta of enviadas) {
      const base = { idEnvioFormulario: envio.idEnvioFormulario, idPergunta: resposta.idPergunta }
      if (resposta.indicesOpcoes) {
        for (const indice of resposta.indicesOpcoes) respostas.push({ ...base, idResposta: proximoId++, idOpcao: indice })
      } else {
        respostas.push({
          ...base,
          idResposta: proximoId++,
          valorNumero: resposta.valorNumero,
          valorBooleano: resposta.valorBooleano,
          valorTexto: resposta.valorTexto,
        })
      }
    }

    envio.status = StatusEnvio.Respondido
    envio.dataResposta = new Date().toISOString()
  }
}
