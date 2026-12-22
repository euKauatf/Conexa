import { cursos, disparos, etiquetas, formularioPerguntas, formularios, perguntas } from '@/mocks/db'
import { paginar, removerOnde, simularAtraso, substituirIds } from '@/mocks/utils'
import { TipoPergunta, type Etiqueta, type PerguntaDoBanco } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import { dentroDoIntervalo } from '@/shared/utils/datas'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { normalizar } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { mesmoConteudo } from '../regras'
import type {
  EtiquetaOpcao,
  FaixaUsos,
  FiltroPerguntas,
  NovaPergunta,
  OpcoesPergunta,
  FormularioDaPergunta,
  PerguntaCriadaInfo,
  PerguntaEdicao,
  PerguntaItem,
  ResumoPerguntas,
} from '../types'
import type { PerguntasService } from './PerguntasService'

function paraOpcao(etiqueta: Etiqueta): EtiquetaOpcao {
  return {
    idEtiqueta: etiqueta.idEtiqueta,
    titulo: etiqueta.titulo,
    cor: etiqueta.cor,
    tipo: etiqueta.tipo,
    nomesCursos: cursos.filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome),
  }
}

function ultimoEnvioDa(idPergunta: number): string | undefined {
  const idsFormularios = formularioPerguntas.filter((f) => f.idPergunta === idPergunta).map((f) => f.idFormulario)
  return disparos
    .filter((d) => idsFormularios.includes(d.idFormulario))
    .map((d) => d.dataDisparo)
    .sort()
    .at(-1)
}

function estaNoFormulario(idPergunta: number, idFormulario: number): boolean {
  return formularioPerguntas.some((f) => f.idPergunta === idPergunta && f.idFormulario === idFormulario)
}

function montarItem(pergunta: PerguntaDoBanco): PerguntaItem {
  return {
    ...pergunta,
    etiquetas: etiquetas.filter((e) => e.idsPerguntas.includes(pergunta.idPergunta)).map(paraOpcao),
    usosEmFormularios: formularioPerguntas.filter((f) => f.idPergunta === pergunta.idPergunta).length,
    dataUltimoEnvio: ultimoEnvioDa(pergunta.idPergunta),
  }
}

function passaNaFaixa(usos: number, faixa: FaixaUsos): boolean {
  switch (faixa) {
    case 'nenhum':
      return usos === 0
    case 'de1a2':
      return usos >= 1 && usos <= 2
    case 'mais3':
      return usos >= 3
    default:
      return true
  }
}

function formulariosDa(idPergunta: number): FormularioDaPergunta[] {
  return formularioPerguntas
    .filter((f) => f.idPergunta === idPergunta)
    .map(({ idFormulario }) => ({
      idFormulario,
      titulo: formularios.find((f) => f.idFormulario === idFormulario)?.titulo ?? '—',
      disparado: disparos.some((d) => d.idFormulario === idFormulario),
    }))
}

function enunciadoRepetido(texto: string, ignorar?: number): boolean {
  const chave = normalizar(textoSemFormatacao(texto))
  return perguntas.some((p) => p.ativa && p.idPergunta !== ignorar && normalizar(textoSemFormatacao(p.texto)) === chave)
}

function ligarEtiquetas(idPergunta: number, idsEtiquetas: number[]) {
  for (const etiqueta of etiquetas) {
    const outras = etiqueta.idsPerguntas.filter((id) => id !== idPergunta)
    substituirIds(etiqueta.idsPerguntas, idsEtiquetas.includes(etiqueta.idEtiqueta) ? [...outras, idPergunta] : outras)
  }
}

function inserir(dados: NovaPergunta): PerguntaCriadaInfo {
  const idPergunta = Math.max(0, ...perguntas.map((p) => p.idPergunta)) + 1
  const { idsEtiquetas, ...pergunta } = dados
  perguntas.push({ ...pergunta, idPergunta, ativa: true, dataCriacao: new Date().toISOString() })
  ligarEtiquetas(idPergunta, idsEtiquetas)
  return { ...dados, idPergunta }
}

function criarNovaVersao(anterior: PerguntaDoBanco, dados: NovaPergunta): PerguntaCriadaInfo {
  const formulariosAbertos = formulariosDa(anterior.idPergunta)
    .filter((f) => !f.disparado)
    .map((f) => f.idFormulario)
  const nova = inserir(dados)
  for (const vinculo of formularioPerguntas) {
    if (vinculo.idPergunta === anterior.idPergunta && formulariosAbertos.includes(vinculo.idFormulario)) {
      vinculo.idPergunta = nova.idPergunta
    }
  }
  anterior.ativa = false
  return nova
}

function filtrar(filtro: FiltroPerguntas): PerguntaItem[] {
  const termo = normalizar(filtro.busca)

  return perguntas
    .filter((p) => p.ativa === (filtro.situacao === 'ativas'))
    .map(montarItem)
    .filter((p) => !termo || normalizar(textoSemFormatacao(p.texto)).includes(termo))
    .filter((p) => filtro.tipos.length === 0 || filtro.tipos.includes(p.tipo))
    .filter((p) => filtro.idsEtiquetas.length === 0 || p.etiquetas.some((e) => filtro.idsEtiquetas.includes(e.idEtiqueta)))
    .filter((p) => passaNaFaixa(p.usosEmFormularios, filtro.usos))
    .filter((p) => filtro.idFormulario === undefined || estaNoFormulario(p.idPergunta, filtro.idFormulario))
    .filter((p) => !filtro.envio || Boolean(p.dataUltimoEnvio) === (filtro.envio === 'enviada'))
    .filter((p) => filtro.obrigatoria === undefined || p.obrigatoria === filtro.obrigatoria)
    .filter((p) => dentroDoIntervalo(p.dataUltimoEnvio, filtro.ultimoEnvio))
    .filter((p) => dentroDoIntervalo(p.dataCriacao, filtro.criacao))
}

export class PerguntasMockService implements PerguntasService {
  async listar(filtro: FiltroPerguntas, pagina: PaginaRequest): Promise<PaginaResultado<PerguntaItem>> {
    await simularAtraso()
    return paginar(
      filtrar(filtro).sort((a, b) => b.dataCriacao.localeCompare(a.dataCriacao)),
      pagina,
    )
  }

  async obterResumo(filtro: FiltroPerguntas): Promise<ResumoPerguntas> {
    await simularAtraso()
    const deTodosOsTipos = filtrar({ ...filtro, tipos: [] })
    const porTipo = Object.fromEntries(
      Object.values(TipoPergunta).map((tipo) => [tipo, deTodosOsTipos.filter((p) => p.tipo === tipo).length]),
    ) as Record<TipoPergunta, number>

    return {
      total: filtrar(filtro).length,
      totalGeral: perguntas.filter((p) => p.ativa === (filtro.situacao === 'ativas')).length,
      porTipo,
      semUso: filtrar({ ...filtro, usos: 'nenhum' }).length,
    }
  }

  async obterOpcoes(): Promise<OpcoesPergunta> {
    await simularAtraso()
    return {
      etiquetas: etiquetas.map(paraOpcao),
      perguntas: perguntas.filter((p) => p.ativa).map(({ idPergunta, texto, tipo }) => ({ idPergunta, texto, tipo })),
      formularios: formularios
        .map(({ idFormulario, titulo }) => ({ idFormulario, titulo }))
        .sort((a, b) => a.titulo.localeCompare(b.titulo)),
    }
  }

  async criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo> {
    await simularAtraso(600)
    if (enunciadoRepetido(dados.texto)) throw new ErroDeCampo('texto', 'Já existe uma pergunta com esse enunciado.')
    return inserir(dados)
  }

  async obter(idPergunta: number): Promise<PerguntaEdicao | null> {
    await simularAtraso()
    const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
    if (!pergunta) return null
    return {
      idPergunta,
      texto: pergunta.texto,
      tipo: pergunta.tipo,
      obrigatoria: pergunta.obrigatoria,
      opcoes: [...pergunta.opcoes],
      escala: pergunta.escala ? { ...pergunta.escala } : undefined,
      idsEtiquetas: etiquetas.filter((e) => e.idsPerguntas.includes(idPergunta)).map((e) => e.idEtiqueta),
      ativa: pergunta.ativa,
      formularios: formulariosDa(idPergunta),
    }
  }

  async atualizar(idPergunta: number, dados: NovaPergunta): Promise<PerguntaCriadaInfo> {
    await simularAtraso(600)
    const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
    if (!pergunta) throw new ErroDeRegra('Essa pergunta não existe mais.')

    if (enunciadoRepetido(dados.texto, idPergunta)) throw new ErroDeCampo('texto', 'Já existe uma pergunta com esse enunciado.')

    const jaEnviada = formulariosDa(idPergunta).some((f) => f.disparado)
    if (jaEnviada && !mesmoConteudo(pergunta, dados)) return criarNovaVersao(pergunta, dados)

    const { idsEtiquetas, ...campos } = dados
    Object.assign(pergunta, { ...campos, escala: campos.escala })
    ligarEtiquetas(idPergunta, idsEtiquetas)

    return { ...dados, idPergunta }
  }

  async mudarAtivacao(idPergunta: number, ativa: boolean): Promise<void> {
    await simularAtraso(400)
    const pergunta = perguntas.find((p) => p.idPergunta === idPergunta)
    if (!pergunta) throw new ErroDeRegra('Essa pergunta não existe mais.')
    if (ativa && enunciadoRepetido(pergunta.texto, idPergunta)) {
      throw new ErroDeRegra('Já existe uma pergunta ativa com esse mesmo enunciado. Desative a outra antes de reativar esta.')
    }
    pergunta.ativa = ativa
  }

  async excluir(idPergunta: number): Promise<void> {
    await simularAtraso(500)
    const usos = formulariosDa(idPergunta)
    if (usos.length > 0) {
      throw new ErroDeRegra(`Essa pergunta está em ${usos.length === 1 ? '1 formulário' : `${usos.length} formulários`}. Tire dos formulários antes de excluir.`)
    }
    removerOnde(perguntas, (p) => p.idPergunta === idPergunta)
    ligarEtiquetas(idPergunta, [])
  }
}
