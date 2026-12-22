import { StatusEnvio, TipoPergunta, type EnvioFormulario, type PerguntaDoBanco, type Resposta } from '@/domain'
import { cursos, disparos, envios, formularioPerguntas, formularios, perguntas, pessoas, respostas, turmas } from '@/mocks/db'
import { simularAtraso } from '@/mocks/utils'
import { dentroDoIntervalo } from '@/shared/utils/datas'
import { ErroDeRegra } from '@/shared/utils/erros'
import { pontuarBusca } from '@/shared/utils/similaridade'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { avaliarProtecao, contarPessoas, type Respondente } from '../anonimato'
import { explicacaoDaProtecao } from '../formatos'
import type {
  ContagemDeResposta,
  FaixaTaxa,
  FiltroListaResultados,
  FiltroResultado,
  Participacao,
  Protecao,
  ResultadoFormulario,
  ResultadoItem,
  ResultadoPergunta,
  TabelaAnonima,
} from '../types'
import type { ResultadosService } from './ResultadosService'

function cursoDoEnvio(envio: EnvioFormulario): number | undefined {
  const pessoa = pessoas.find((p) => p.idPessoa === envio.idPessoa)
  return turmas.find((t) => t.idTurma === pessoa?.idTurma)?.idCurso
}

function enviosDoFiltro(idFormulario: number, filtro: FiltroResultado): EnvioFormulario[] {
  return envios.filter(
    (e) =>
      e.idFormulario === idFormulario &&
      (filtro.idDisparo === undefined || e.idDisparo === filtro.idDisparo) &&
      (filtro.idCurso === undefined || cursoDoEnvio(e) === filtro.idCurso),
  )
}

function respondidosDe(lista: EnvioFormulario[]): EnvioFormulario[] {
  return lista.filter((e) => e.status === StatusEnvio.Respondido)
}

function participacaoDe(lista: EnvioFormulario[]): Participacao {
  const enviados = lista.filter((e) => e.status !== StatusEnvio.Pendente)
  const naoEntregues = enviados.filter((e) => e.status === StatusEnvio.Falhou).length
  const respondidos = respondidosDe(lista)
  return {
    enviados: enviados.length,
    entregues: enviados.length - naoEntregues,
    naoEntregues,
    respondidos: respondidos.length,
    pessoas: contarPessoas(respondidos),
  }
}

function respondentesDe(respondidos: EnvioFormulario[]): Respondente[] {
  return respondidos.map((e) => ({
    idEnvio: e.idEnvioFormulario,
    idPessoa: e.idPessoa,
    idDisparo: e.idDisparo,
    idCurso: cursoDoEnvio(e) ?? 0,
  }))
}

function protecaoDaPergunta(idPergunta: number, respondentes: Respondente[], filtro: FiltroResultado): Protecao {
  const idsEnvios = new Set(respostas.filter((r) => r.idPergunta === idPergunta).map((r) => r.idEnvioFormulario))
  return avaliarProtecao(respondentes.filter((r) => idsEnvios.has(r.idEnvio)), filtro)
}

function perguntasDoFormulario(idFormulario: number): PerguntaDoBanco[] {
  return formularioPerguntas
    .filter((f) => f.idFormulario === idFormulario)
    .map((f) => perguntas.find((p) => p.idPergunta === f.idPergunta))
    .filter((p) => p !== undefined)
}

function embaralhar<T>(itens: T[], chave: (item: T) => number): T[] {
  const peso = (n: number) => (Math.imul(n ^ 0x5bd1e995, 2654435761) >>> 0) % 100003
  return [...itens].sort((a, b) => peso(chave(a)) - peso(chave(b)))
}

function rotulosDaPergunta(pergunta: PerguntaDoBanco): string[] {
  switch (pergunta.tipo) {
    case TipoPergunta.SimNao:
      return ['Sim', 'Não']
    case TipoPergunta.Nota: {
      const { minimo, maximo } = pergunta.escala ?? { minimo: 1, maximo: 5 }
      return Array.from({ length: maximo - minimo + 1 }, (_, i) => String(minimo + i))
    }
    case TipoPergunta.TextoLivre:
      return []
    default:
      return pergunta.opcoes
  }
}

function indiceDaResposta(pergunta: PerguntaDoBanco, resposta: Resposta): number | undefined {
  switch (pergunta.tipo) {
    case TipoPergunta.SimNao:
      return resposta.valorBooleano === undefined ? undefined : resposta.valorBooleano ? 0 : 1
    case TipoPergunta.Nota:
      return resposta.valorNumero === undefined ? undefined : resposta.valorNumero - (pergunta.escala?.minimo ?? 1)
    default:
      return resposta.idOpcao
  }
}

function resultadoDaPergunta(pergunta: PerguntaDoBanco, dasRespostas: Resposta[], protecao: Protecao): ResultadoPergunta {
  const daPergunta = dasRespostas.filter((r) => r.idPergunta === pergunta.idPergunta)
  const base = {
    idPergunta: pergunta.idPergunta,
    texto: pergunta.texto,
    tipo: pergunta.tipo,
    obrigatoria: pergunta.obrigatoria,
    respondidas: new Set(daPergunta.map((r) => r.idEnvioFormulario)).size,
    escala: pergunta.escala,
    protecao,
  }
  if (protecao !== 'nenhuma') return { ...base, contagens: [], textos: [] }

  const contagens: ContagemDeResposta[] = rotulosDaPergunta(pergunta).map((rotulo) => ({ rotulo, quantidade: 0 }))

  for (const resposta of daPergunta) {
    const indice = indiceDaResposta(pergunta, resposta)
    if (indice !== undefined && contagens[indice]) contagens[indice].quantidade++
  }

  const notas = daPergunta.map((r) => r.valorNumero).filter((n) => n !== undefined)
  const textos = embaralhar(
    daPergunta.filter((r) => r.valorTexto?.trim()),
    (r) => r.idResposta,
  ).map((r) => r.valorTexto!.trim())

  return {
    ...base,
    contagens,
    media: pergunta.tipo === TipoPergunta.Nota && notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : undefined,
    textos,
  }
}

function valorDaCelula(pergunta: PerguntaDoBanco, daPessoa: Resposta[]): string {
  const doEnvio = daPessoa.filter((r) => r.idPergunta === pergunta.idPergunta)
  if (!doEnvio.length) return ''
  const rotulos = rotulosDaPergunta(pergunta)
  if (pergunta.tipo === TipoPergunta.TextoLivre) return doEnvio[0].valorTexto?.trim() ?? ''
  return doEnvio
    .map((r) => rotulos[indiceDaResposta(pergunta, r) ?? -1])
    .filter(Boolean)
    .join(' | ')
}

function passaNaTaxa({ respondidos, entregues }: ResultadoItem, faixa?: FaixaTaxa): boolean {
  const taxa = entregues ? respondidos / entregues : 0
  switch (faixa) {
    case 'ate25':
      return taxa < 0.25
    case 'de25a50':
      return taxa >= 0.25 && taxa <= 0.5
    case 'mais50':
      return taxa > 0.5
    default:
      return true
  }
}

function passaNoFiltro(item: ResultadoItem, filtro: FiltroListaResultados): boolean {
  const termo = filtro.busca.trim()
  return (
    (!termo || pontuarBusca(termo, item.titulo) > 0) &&
    (filtro.status === undefined || item.status === filtro.status) &&
    (!filtro.coleta || item.recebendoRespostas === (filtro.coleta === 'aberta')) &&
    passaNaTaxa(item, filtro.taxa) &&
    dentroDoIntervalo(item.ultimoDisparo, filtro.ultimoDisparo)
  )
}

export class ResultadosMockService implements ResultadosService {
  async listar(filtro: FiltroListaResultados): Promise<ResultadoItem[]> {
    await simularAtraso()
    return formularios
      .map((formulario) => {
        const dele = disparos.filter((d) => d.idFormulario === formulario.idFormulario)
        const seus = envios.filter((e) => e.idFormulario === formulario.idFormulario)
        const { entregues, respondidos, pessoas } = participacaoDe(seus)
        const prazoFinal = dele.map((d) => d.dataLimite).sort().at(-1) ?? ''
        return {
          idFormulario: formulario.idFormulario,
          titulo: formulario.titulo,
          status: formulario.status,
          quantidadeDisparos: dele.length,
          entregues,
          respondidos,
          pessoas,
          ultimoDisparo: dele.map((d) => d.dataDisparo).sort().at(-1) ?? '',
          prazoFinal,
          recebendoRespostas: prazoFinal > new Date().toISOString(),
        }
      })
      .filter((item) => item.quantidadeDisparos > 0 && passaNoFiltro(item, filtro))
      .sort((a, b) => b.ultimoDisparo.localeCompare(a.ultimoDisparo))
  }

  async obter(idFormulario: number, filtro: FiltroResultado): Promise<ResultadoFormulario | null> {
    await simularAtraso()
    const formulario = formularios.find((f) => f.idFormulario === idFormulario)
    if (!formulario) return null

    const todos = envios.filter((e) => e.idFormulario === idFormulario)
    const doFiltro = enviosDoFiltro(idFormulario, filtro)
    const respondentes = respondentesDe(respondidosDe(todos))
    const protecao = avaliarProtecao(respondentes, filtro)
    const ids = new Set(respondidosDe(doFiltro).map((e) => e.idEnvioFormulario))
    const dasRespostas = respostas.filter((r) => ids.has(r.idEnvioFormulario))
    const idsCursos = new Set(todos.map(cursoDoEnvio))

    return {
      idFormulario,
      titulo: formulario.titulo,
      status: formulario.status,
      opcoes: {
        disparos: disparos
          .filter((d) => d.idFormulario === idFormulario)
          .map(({ idDisparo, nome }) => ({ idDisparo, nome })),
        cursos: cursos.filter((c) => idsCursos.has(c.idCurso)).map(({ idCurso, nome }) => ({ idCurso, nome })),
      },
      participacao: participacaoDe(doFiltro),
      protecao,
      perguntas:
        protecao === 'nenhuma'
          ? perguntasDoFormulario(idFormulario).map((p) =>
              resultadoDaPergunta(p, dasRespostas, protecaoDaPergunta(p.idPergunta, respondentes, filtro)),
            )
          : [],
    }
  }

  async respostasAnonimas(idFormulario: number, filtro: FiltroResultado): Promise<TabelaAnonima> {
    await simularAtraso()
    const respondentes = respondentesDe(respondidosDe(enviosDoFiltro(idFormulario, {})))
    const protecao = avaliarProtecao(respondentes, filtro)
    if (protecao !== 'nenhuma') throw new ErroDeRegra(explicacaoDaProtecao[protecao])

    const respondidos = respondidosDe(enviosDoFiltro(idFormulario, filtro))
    const doFormulario = perguntasDoFormulario(idFormulario).filter(
      (p) => protecaoDaPergunta(p.idPergunta, respondentes, filtro) === 'nenhuma',
    )
    return {
      colunas: doFormulario.map((p) => textoSemFormatacao(p.texto)),
      linhas: embaralhar(respondidos, (e) => e.idEnvioFormulario).map((envio) => {
        const daPessoa = respostas.filter((r) => r.idEnvioFormulario === envio.idEnvioFormulario)
        return doFormulario.map((p) => valorDaCelula(p, daPessoa))
      }),
    }
  }
}
