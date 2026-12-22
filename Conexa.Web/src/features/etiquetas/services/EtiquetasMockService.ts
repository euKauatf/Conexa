import { cursos, disparoEtiquetas, disparos, etiquetas, formularios, perguntas, pessoas, turmas } from '@/mocks/db'
import { pessoaNaEtiqueta } from '@/mocks/regras'
import { paginar, removerOnde, simularAtraso } from '@/mocks/utils'
import { TipoEtiqueta, type Etiqueta } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { dentroDoIntervalo } from '@/shared/utils/datas'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import type {
  EtiquetaEdicao,
  EtiquetaResumo,
  FaixaEgressos,
  FiltroEtiquetas,
  FiltroUso,
  NovaEtiqueta,
  OpcoesEtiqueta,
  ResumoEtiquetas,
} from '../types'
import { limparTitulo } from '../validacao'
import type { EtiquetasService } from './EtiquetasService'

function contarEgressos(etiqueta: Etiqueta): number {
  return pessoas.filter((pessoa) => pessoaNaEtiqueta(pessoa, turmas.find((t) => t.idTurma === pessoa.idTurma), etiqueta)).length
}

function ultimoDisparoDa(idEtiqueta: number): string | undefined {
  const idsDisparos = disparoEtiquetas.filter((d) => d.idEtiqueta === idEtiqueta).map((d) => d.idDisparo)
  return disparos
    .filter((d) => idsDisparos.includes(d.idDisparo))
    .map((d) => d.dataDisparo)
    .sort()
    .at(-1)
}

function resumir(etiqueta: Etiqueta): EtiquetaResumo {
  return {
    ...etiqueta,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
    usosEmPerguntas: perguntas.filter((p) => p.ativa && etiqueta.idsPerguntas.includes(p.idPergunta)).length,
    usosEmFormularios: etiqueta.idsFormularios.length,
    usosEmDisparos: disparoEtiquetas.filter((d) => d.idEtiqueta === etiqueta.idEtiqueta).length,
    quantidadeEgressos: contarEgressos(etiqueta),
    ultimoDisparo: ultimoDisparoDa(etiqueta.idEtiqueta),
  }
}

function recusarTituloRepetido(titulo: string, idIgnorado?: number) {
  const procurado = normalizar(limparTitulo(titulo))
  const repetido = etiquetas.some((e) => e.idEtiqueta !== idIgnorado && normalizar(limparTitulo(e.titulo)) === procurado)
  if (repetido) throw new ErroDeCampo('titulo', 'Já existe uma etiqueta com esse título.')
}

function passaNoUso(quantidade: number, filtro: FiltroUso): boolean {
  if (filtro === 'com') return quantidade > 0
  if (filtro === 'sem') return quantidade === 0
  return true
}

function passaNaFaixa(quantidade: number, faixa: FaixaEgressos): boolean {
  switch (faixa) {
    case 'nenhum':
      return quantidade === 0
    case 'ate5':
      return quantidade >= 1 && quantidade <= 5
    case 'de6a10':
      return quantidade >= 6 && quantidade <= 10
    case 'mais10':
      return quantidade > 10
    default:
      return true
  }
}

function filtrar(filtro: FiltroEtiquetas): EtiquetaResumo[] {
  const termo = normalizar(filtro.busca)

  return etiquetas
    .map(resumir)
    .filter((e) => !termo || normalizar(`${e.titulo} ${e.descricao ?? ''}`).includes(termo))
    .filter((e) => filtro.tipo === undefined || e.tipo === filtro.tipo)
    .filter((e) => filtro.idCurso === undefined || e.idsCursos.length === 0 || e.idsCursos.includes(filtro.idCurso))
    .filter((e) => passaNoUso(e.usosEmPerguntas, filtro.perguntas))
    .filter((e) => passaNoUso(e.usosEmFormularios, filtro.formularios))
    .filter((e) => passaNoUso(e.usosEmDisparos, filtro.disparos))
    .filter((e) => passaNaFaixa(e.quantidadeEgressos, filtro.egressos))
    .filter((e) => filtro.situacao === undefined || e.situacoes.includes(filtro.situacao))
    .filter((e) => !filtro.periodoLetivo || e.periodosLetivos.length === 0 || e.periodosLetivos.includes(filtro.periodoLetivo))
    .filter((e) => dentroDoIntervalo(e.ultimoDisparo, filtro.ultimoDisparo))
    .filter((e) => dentroDoIntervalo(e.dataCriacao, filtro.criacao))
    .sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao))
}

export class EtiquetasMockService implements EtiquetasService {
  async listar(filtro: FiltroEtiquetas, pagina: PaginaRequest): Promise<PaginaResultado<EtiquetaResumo>> {
    await simularAtraso()
    return paginar(filtrar(filtro), pagina)
  }

  async obterResumo(filtro: FiltroEtiquetas): Promise<ResumoEtiquetas> {
    await simularAtraso()
    const porTipo = filtrar({ ...filtro, tipo: undefined })

    return {
      total: filtrar(filtro).length,
      totalGeral: etiquetas.length,
      genericas: porTipo.filter((e) => e.tipo === TipoEtiqueta.Generica).length,
      especificas: porTipo.filter((e) => e.tipo === TipoEtiqueta.Especifica).length,
      semUso: filtrar({ ...filtro, perguntas: 'sem', formularios: 'sem', disparos: 'sem' }).length,
    }
  }

  async obterOpcoes(): Promise<OpcoesEtiqueta> {
    await simularAtraso()
    const periodos = [...new Set(turmas.map((t) => t.periodoLetivo))].sort().reverse()

    return {
      cursos: cursos.map(({ idCurso, nome }) => ({ idCurso, nome })),
      periodosLetivos: periodos,
      formularios: [...formularios],
      perguntas: [...perguntas],
    }
  }

  async criar(dados: NovaEtiqueta): Promise<Etiqueta> {
    await simularAtraso(600)

    recusarTituloRepetido(dados.titulo)

    const nova: Etiqueta = {
      ...dados,
      idEtiqueta: Math.max(0, ...etiquetas.map((e) => e.idEtiqueta)) + 1,
      dataCriacao: new Date().toISOString(),
    }
    etiquetas.push(nova)
    return nova
  }

  async obter(idEtiqueta: number): Promise<EtiquetaEdicao | null> {
    await simularAtraso()
    const etiqueta = etiquetas.find((e) => e.idEtiqueta === idEtiqueta)
    if (!etiqueta) return null
    return {
      ...etiqueta,
      usosEmDisparos: disparoEtiquetas.filter((d) => d.idEtiqueta === idEtiqueta).length,
    }
  }

  async atualizar(idEtiqueta: number, dados: NovaEtiqueta): Promise<Etiqueta> {
    await simularAtraso(600)
    const etiqueta = etiquetas.find((e) => e.idEtiqueta === idEtiqueta)
    if (!etiqueta) throw new ErroDeRegra('Essa etiqueta não existe mais.')

    recusarTituloRepetido(dados.titulo, idEtiqueta)

    Object.assign(etiqueta, { ...dados, descricao: dados.descricao })
    return { ...etiqueta }
  }

  async excluir(idEtiqueta: number): Promise<void> {
    await simularAtraso(500)
    const disparosDela = disparoEtiquetas.filter((d) => d.idEtiqueta === idEtiqueta).length
    if (disparosDela > 0) {
      throw new ErroDeRegra('Essa etiqueta já foi usada em disparos e precisa continuar no histórico.')
    }
    removerOnde(etiquetas, (e) => e.idEtiqueta === idEtiqueta)
  }
}
