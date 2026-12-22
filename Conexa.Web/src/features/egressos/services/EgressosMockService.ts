import { cursos, disparos, envios, etiquetas, formularios, pessoas, turmas } from '@/mocks/db'
import { pessoaNaEtiqueta } from '@/mocks/regras'
import { paginar, simularAtraso } from '@/mocks/utils'
import { Situacao, StatusEnvio, type Pessoa } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { dentroDoIntervalo } from '@/shared/utils/datas'
import { pontuarBusca } from '@/shared/utils/similaridade'
import type { EgressoResumo, FichaEgresso, FiltroEgressos, OpcoesEgressos, ResumoEgressos, StatusContato } from '../types'
import type { EgressosService } from './EgressosService'

function turmaDa(pessoa: Pessoa) {
  return turmas.find((t) => t.idTurma === pessoa.idTurma)!
}

function cursoDa(pessoa: Pessoa) {
  return cursos.find((c) => c.idCurso === turmaDa(pessoa).idCurso)!
}

function enviosDa(pessoa: Pessoa, idDisparo?: number) {
  return envios.filter((e) => e.idPessoa === pessoa.idPessoa && (idDisparo === undefined || e.idDisparo === idDisparo))
}

function recebidosDa(pessoa: Pessoa, idDisparo?: number) {
  return enviosDa(pessoa, idDisparo).filter((e) => e.status === StatusEnvio.Enviado || e.status === StatusEnvio.Respondido)
}

function ultimoEnvioDa(pessoa: Pessoa, idDisparo?: number): string | undefined {
  return recebidosDa(pessoa, idDisparo).flatMap((e) => e.dataEnvio ?? []).sort().at(-1)
}

function contatoDa(pessoa: Pessoa, idDisparo?: number): StatusContato {
  const seus = enviosDa(pessoa, idDisparo)
  if (seus.some((e) => e.status === StatusEnvio.Respondido)) return 'respondeu'
  if (seus.some((e) => e.status === StatusEnvio.Enviado)) return 'aguardando'
  return 'semContato'
}

function etiquetasDa(pessoa: Pessoa) {
  return etiquetas
    .filter((e) => pessoaNaEtiqueta(pessoa, turmaDa(pessoa), e))
    .map(({ idEtiqueta, titulo, cor }) => ({ idEtiqueta, titulo, cor }))
}

function pontuar(termo: string, pessoa: Pessoa): number {
  if (!termo) return 1
  if (pessoa.matricula.startsWith(termo.replace(/\D/g, '')) && /\d/.test(termo)) return 1
  return pontuarBusca(termo, pessoa.nome)
}

function paraResumo(pessoa: Pessoa, idDisparo?: number): EgressoResumo {
  const curso = cursoDa(pessoa)
  const recebidos = recebidosDa(pessoa, idDisparo)

  return {
    idPessoa: pessoa.idPessoa,
    nome: pessoa.nome,
    matricula: pessoa.matricula,
    curso: curso.nome,
    escolaridade: curso.escolaridade,
    periodoLetivo: turmaDa(pessoa).periodoLetivo,
    situacao: pessoa.situacao,
    contato: contatoDa(pessoa, idDisparo),
    formulariosRecebidos: recebidos.length,
    formulariosRespondidos: recebidos.filter((e) => e.status === StatusEnvio.Respondido).length,
    dataUltimoEnvio: ultimoEnvioDa(pessoa, idDisparo),
  }
}

function filtrar(filtro: FiltroEgressos): Pessoa[] {
  const termo = filtro.busca.trim()
  const etiqueta = etiquetas.find((e) => e.idEtiqueta === filtro.idEtiqueta)

  return pessoas
    .map((pessoa) => ({ pessoa, nota: pontuar(termo, pessoa) }))
    .filter(({ nota }) => nota > 0)
    .filter(({ pessoa }) => filtro.idCurso === undefined || cursoDa(pessoa).idCurso === filtro.idCurso)
    .filter(({ pessoa }) => !filtro.periodoDe || turmaDa(pessoa).periodoLetivo >= filtro.periodoDe)
    .filter(({ pessoa }) => !filtro.periodoAte || turmaDa(pessoa).periodoLetivo <= filtro.periodoAte)
    .filter(({ pessoa }) => filtro.situacoes.length === 0 || filtro.situacoes.includes(pessoa.situacao))
    .filter(({ pessoa }) => !etiqueta || pessoaNaEtiqueta(pessoa, turmaDa(pessoa), etiqueta))
    .filter(({ pessoa }) => filtro.unidade === undefined || cursoDa(pessoa).unidade === filtro.unidade)
    .filter(({ pessoa }) => filtro.turno === undefined || cursoDa(pessoa).turno === filtro.turno)
    .filter(({ pessoa }) => filtro.escolaridade === undefined || cursoDa(pessoa).escolaridade === filtro.escolaridade)
    .filter(({ pessoa }) => filtro.idDisparo === undefined || enviosDa(pessoa, filtro.idDisparo).length > 0)
    .filter(({ pessoa }) => !filtro.contato || contatoDa(pessoa, filtro.idDisparo) === filtro.contato)
    .filter(({ pessoa }) => dentroDoIntervalo(ultimoEnvioDa(pessoa, filtro.idDisparo), filtro.ultimoEnvio))
    .sort((a, b) => b.nota - a.nota || a.pessoa.nome.localeCompare(b.pessoa.nome))
    .map(({ pessoa }) => pessoa)
}

export class EgressosMockService implements EgressosService {
  async listar(filtro: FiltroEgressos, pagina: PaginaRequest): Promise<PaginaResultado<EgressoResumo>> {
    await simularAtraso()
    return paginar(filtrar(filtro).map((pessoa) => paraResumo(pessoa, filtro.idDisparo)), pagina)
  }

  async obterResumo(filtro: FiltroEgressos): Promise<ResumoEgressos> {
    await simularAtraso()
    const deTodasAsSituacoes = filtrar({ ...filtro, situacoes: [] })
    const porSituacao = Object.fromEntries(
      Object.values(Situacao).map((s) => [s, deTodasAsSituacoes.filter((p) => p.situacao === s).length]),
    ) as Record<Situacao, number>

    return { total: filtrar(filtro).length, totalGeral: pessoas.length, porSituacao }
  }

  async obterOpcoes(): Promise<OpcoesEgressos> {
    await simularAtraso()
    return {
      cursos: cursos.map(({ idCurso, nome }) => ({ idCurso, nome })).sort((a, b) => a.nome.localeCompare(b.nome)),
      periodosLetivos: [...new Set(turmas.map((t) => t.periodoLetivo))].sort(),
      etiquetas: etiquetas.map(({ idEtiqueta, titulo, cor }) => ({ idEtiqueta, titulo, cor })),
      disparos: [...disparos]
        .sort((a, b) => b.dataDisparo.localeCompare(a.dataDisparo))
        .map(({ idDisparo, nome }) => ({ idDisparo, nome })),
    }
  }

  async obterFicha(idPessoa: number): Promise<FichaEgresso | null> {
    await simularAtraso()
    const pessoa = pessoas.find((p) => p.idPessoa === idPessoa)
    if (!pessoa) return null
    const turma = turmaDa(pessoa)
    const curso = cursoDa(pessoa)

    return {
      idPessoa: pessoa.idPessoa,
      nome: pessoa.nome,
      matricula: pessoa.matricula,
      email: pessoa.email,
      telefone: pessoa.telefone,
      situacao: pessoa.situacao,
      contato: contatoDa(pessoa),
      curso: { nome: curso.nome, escolaridade: curso.escolaridade, unidade: curso.unidade, turno: curso.turno },
      turma: { periodo: turma.periodo, periodoLetivo: turma.periodoLetivo },
      etiquetas: etiquetasDa(pessoa),
      envios: envios
        .filter((e) => e.idPessoa === pessoa.idPessoa)
        .map((envio) => {
          const disparo = disparos.find((d) => d.idDisparo === envio.idDisparo)
          return {
            idEnvio: envio.idEnvioFormulario,
            codigo: envio.codigo,
            disparo: disparo?.nome ?? '—',
            formulario: formularios.find((f) => f.idFormulario === envio.idFormulario)?.titulo ?? '—',
            status: envio.status,
            dataEnvio: envio.dataEnvio,
            dataLimite: envio.dataExpiracao,
            dataResposta: envio.dataResposta,
          }
        })
        .sort((a, b) => (b.dataEnvio ?? b.dataLimite).localeCompare(a.dataEnvio ?? a.dataLimite)),
    }
  }
}
