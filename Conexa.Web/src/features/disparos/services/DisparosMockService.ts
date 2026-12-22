import { StatusEnvio, StatusFormulario, type Etiqueta, type FormularioDoBanco, type Pessoa } from '@/domain'
import type { EtiquetaOpcao } from '@/features/etiquetas/types'
import { minutosEstimados } from '@/features/formularios/regras'
import { cursos, disparoEtiquetas, disparos, envios, etiquetas, formularioPerguntas, formularios, perguntas, pessoas, turmas } from '@/mocks/db'
import { pessoaNaEtiqueta } from '@/mocks/regras'
import { gerarCodigo, simularAtraso } from '@/mocks/utils'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import type {
  DisparoCriadoInfo,
  EscolhaDePublico,
  FormularioDisponivel,
  NovoDisparo,
  OpcoesDisparo,
  PublicoDoDisparo,
  PublicoPorCurso,
} from '../types'
import type { DisparosService } from './DisparosService'

function paraEtiquetaOpcao(etiqueta: Etiqueta): EtiquetaOpcao {
  return {
    idEtiqueta: etiqueta.idEtiqueta,
    titulo: etiqueta.titulo,
    cor: etiqueta.cor,
    tipo: etiqueta.tipo,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
  }
}

function paraFormularioDisponivel({ idFormulario, titulo }: FormularioDoBanco): FormularioDisponivel {
  const idsPerguntas = formularioPerguntas.filter((f) => f.idFormulario === idFormulario).map((f) => f.idPergunta)
  const anteriores = disparos.filter((d) => d.idFormulario === idFormulario)

  return {
    idFormulario,
    titulo,
    quantidadePerguntas: idsPerguntas.length,
    minutosEstimados: minutosEstimados(perguntas.filter((p) => idsPerguntas.includes(p.idPergunta))),
    idsEtiquetas: etiquetas.filter((e) => e.idsFormularios.includes(idFormulario)).map((e) => e.idEtiqueta),
    quantidadeDisparos: anteriores.length,
    ultimoDisparo: anteriores.map((d) => d.dataDisparo).sort().at(-1),
  }
}

function pessoasDasEtiquetas(idsEtiquetas: number[]): Pessoa[] {
  const escolhidas = etiquetas.filter((e) => idsEtiquetas.includes(e.idEtiqueta))
  return pessoas.filter((pessoa) => {
    const turma = turmas.find((t) => t.idTurma === pessoa.idTurma)
    return escolhidas.some((etiqueta) => pessoaNaEtiqueta(pessoa, turma, etiqueta))
  })
}

function separarPublico({ idFormulario, idsEtiquetas }: EscolhaDePublico) {
  const encaixados = pessoasDasEtiquetas(idsEtiquetas)
  const anteriores = envios.filter((e) => e.idFormulario === idFormulario)
  const responderam = new Set(anteriores.filter((e) => e.status === StatusEnvio.Respondido).map((e) => e.idPessoa))
  const abertos = new Set(
    anteriores.filter((e) => e.status === StatusEnvio.Enviado && new Date(e.dataExpiracao) > new Date()).map((e) => e.idPessoa),
  )
  const destinatarios = encaixados.filter((p) => !responderam.has(p.idPessoa))

  return { encaixados, destinatarios, comLinkAberto: destinatarios.filter((p) => abertos.has(p.idPessoa)) }
}

function contarPorCurso(destinatarios: Pessoa[]): PublicoPorCurso[] {
  return cursos
    .map(({ idCurso, nome }) => ({
      idCurso,
      nome,
      quantidade: destinatarios.filter((p) => turmas.find((t) => t.idTurma === p.idTurma)?.idCurso === idCurso).length,
    }))
    .filter((curso) => curso.quantidade > 0)
    .sort((a, b) => b.quantidade - a.quantidade)
}

export class DisparosMockService implements DisparosService {
  async obterOpcoes(): Promise<OpcoesDisparo> {
    await simularAtraso()
    return {
      formularios: formularios
        .filter((f) => f.status === StatusFormulario.Publicado)
        .sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao))
        .map(paraFormularioDisponivel),
      etiquetas: etiquetas.map(paraEtiquetaOpcao),
    }
  }

  async calcularPublico(escolha: EscolhaDePublico): Promise<PublicoDoDisparo> {
    await simularAtraso()
    const { encaixados, destinatarios, comLinkAberto } = separarPublico(escolha)

    return {
      encaixados: encaixados.length,
      jaResponderam: encaixados.length - destinatarios.length,
      comLinkAberto: comLinkAberto.length,
      vaoReceber: destinatarios.length,
      porCurso: contarPorCurso(destinatarios),
    }
  }

  async criar(dados: NovoDisparo): Promise<DisparoCriadoInfo> {
    await simularAtraso(800)

    const formulario = formularios.find((f) => f.idFormulario === dados.idFormulario)
    if (formulario?.status !== StatusFormulario.Publicado) {
      throw new ErroDeCampo('formulario', 'Esse formulário não está mais publicado. Escolha outro.')
    }
    if (disparos.some((d) => normalizar(d.nome) === normalizar(dados.nome))) {
      throw new ErroDeCampo('nome', 'Já existe um disparo com esse nome.')
    }
    if (dados.idsEtiquetas.some((id) => !etiquetas.some((e) => e.idEtiqueta === id))) {
      throw new ErroDeCampo('etiquetas', 'Uma das etiquetas foi excluída. Confira o público.')
    }
    if (new Date(dados.dataLimite) <= new Date()) {
      throw new ErroDeCampo('prazo', 'O prazo precisa ser a partir de amanhã.')
    }

    const { destinatarios } = separarPublico(dados)
    if (destinatarios.length === 0) throw new ErroDeRegra('Nenhum egresso desse público receberia o formulário.')

    const idDisparo = Math.max(0, ...disparos.map((d) => d.idDisparo)) + 1
    const { nome, idFormulario, dataLimite, idsEtiquetas } = dados
    const disparo = { idDisparo, idFormulario, nome, dataDisparo: new Date().toISOString(), dataLimite }

    disparos.push(disparo)
    disparoEtiquetas.push(...idsEtiquetas.map((idEtiqueta) => ({ idDisparo, idEtiqueta })))
    envios.push(
      ...destinatarios.map(({ idPessoa }) => {
        const idEnvioFormulario = idDisparo * 1000 + idPessoa
        return {
          idEnvioFormulario,
          idDisparo,
          idFormulario,
          idPessoa,
          codigo: gerarCodigo(idEnvioFormulario),
          status: StatusEnvio.Enviado,
          dataEnvio: disparo.dataDisparo,
          dataExpiracao: dataLimite,
        }
      }),
    )

    return { ...disparo, idsEtiquetas, quantidadeEnvios: destinatarios.length }
  }
}
