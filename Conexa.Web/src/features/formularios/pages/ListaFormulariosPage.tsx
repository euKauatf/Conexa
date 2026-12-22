import { useState } from 'react'
import { Link } from 'react-router'
import { Archive, ArchiveRestore, ChartColumn } from 'lucide-react'
import { rotuloStatusFormulario, StatusFormulario } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { AcoesDaLinha, classeBotaoDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { BarraDeFiltros, CampoDeBusca, ChipsDeFiltro, FiltroDeEscolha } from '@/shared/components/BarraDeFiltros'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { Paginacao } from '@/shared/components/Paginacao'
import { LinhaDaLista, ListaVazia, SeloDeDestaque, TabelaDaLista } from '@/shared/components/TabelaDaLista'
import { TextoRico } from '@/shared/components/TextoRico'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { plural } from '@/shared/utils/texto'
import { MaisFiltros } from '../components/MaisFiltros'
import { StatusFormularioBadge } from '../components/StatusFormularioBadge'
import { useExcluirFormulario, useMudarStatusFormulario } from '../hooks/useEdicaoFormulario'
import { useFiltroFormularios } from '../hooks/useFiltroFormularios'
import { useFormularios } from '../hooks/useFormularios'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { useResumoFormularios } from '../hooks/useResumoFormularios'
import type { FormularioItem, UsoEmDisparos } from '../types'

const TAMANHO_PAGINA = 8

const COLUNAS = [
  { titulo: 'Formulário' },
  { titulo: 'Status' },
  { titulo: 'Etiquetas' },
  { titulo: 'Perguntas', centralizada: true },
  { titulo: 'Disparos', centralizada: true },
  { titulo: 'Respostas', centralizada: true },
  { titulo: 'Criado em' },
  { titulo: 'Ações', oculta: true },
]

function opcoesDeDisparo(nunca?: number): { valor: UsoEmDisparos; rotulo: string }[] {
  return [
    { valor: 'qualquer', rotulo: 'Disparados ou não' },
    { valor: 'nunca', rotulo: nunca === undefined ? 'Nunca disparados' : `Nunca disparados (${nunca})` },
    { valor: 'usado', rotulo: 'Já disparados' },
  ]
}

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

function formatarData(iso: string) {
  return formatoData.format(new Date(iso))
}

export function ListaFormulariosPage() {
  const opcoes = useOpcoesFormulario()
  const { filtro, pagina, temFiltro, filtrar, limparFiltros, mudarPagina } = useFiltroFormularios(opcoes.data)
  const [paraExcluir, setParaExcluir] = useState<FormularioItem | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirFormulario()
  const mudarStatus = useMudarStatusFormulario()

  const { data, isPending, isError, refetch } = useFormularios(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoFormularios(filtro)

  function abrirExclusao(formulario: FormularioItem) {
    excluir.reset()
    mudarStatus.reset()
    setParaExcluir(formulario)
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idFormulario, titulo } = paraExcluir
    excluir.mutate(idFormulario, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso(`O formulário “${titulo}” foi excluído.`)
        if (data?.itens.length === 1 && pagina > 1) mudarPagina(pagina - 1)
      },
    })
  }

  function alternarArquivo(formulario: FormularioItem, aoTerminar?: () => void) {
    const arquivar = formulario.status !== StatusFormulario.Arquivado
    mudarStatus.mutate(
      { id: formulario.idFormulario, status: arquivar ? StatusFormulario.Arquivado : StatusFormulario.Publicado },
      {
        onSuccess: () => {
          aoTerminar?.()
          setAviso(
            arquivar
              ? `“${formulario.titulo}” foi arquivado. Ele sai das opções de disparo, mas o histórico continua.`
              : `“${formulario.titulo}” voltou para os publicados.`,
          )
        },
        onError: () => setAviso(''),
      },
    )
  }

  const total = resumo.data?.total
  const contagem = total === undefined ? undefined : temFiltro ? `${total} de ${resumo.data?.totalGeral}` : `${total} no total`
  const contagemPorStatus: Record<StatusFormulario, number | undefined> = {
    [StatusFormulario.Rascunho]: resumo.data?.rascunhos,
    [StatusFormulario.Publicado]: resumo.data?.publicados,
    [StatusFormulario.Arquivado]: resumo.data?.arquivados,
  }

  return (
    <section className="space-y-4">
      <CabecalhoDaPagina
        titulo="Formulários"
        contagem={contagem}
        onLimparFiltros={temFiltro ? limparFiltros : undefined}
        descricao="Os formulários publicados podem ir num disparo para os egressos."
        acao={{ rotulo: 'Novo formulário', para: '/formularios/criar' }}
      />

      <BarraDeFiltros
        faixa={
          <ChipsDeFiltro
            rotulo="Status"
            rotuloTodos="Todos"
            opcoes={Object.values(StatusFormulario).map((valor) => ({
              valor,
              rotulo: rotuloStatusFormulario[valor],
              contagem: contagemPorStatus[valor],
            }))}
            selecionados={filtro.status}
            onChange={(status) => filtrar('status', status)}
          />
        }
      >
        <CampoDeBusca
          rotulo="Buscar formulário"
          placeholder="Buscar pelo título ou texto de abertura"
          valor={filtro.busca}
          onChange={(busca) => filtrar('busca', busca)}
        />
        <FiltroDeEscolha
          rotulo="Etiqueta"
          valor={String(filtro.idEtiqueta ?? '')}
          onChange={(valor) => filtrar('idEtiqueta', valor ? Number(valor) : undefined)}
          opcoes={[
            { valor: '', rotulo: 'Todas as etiquetas' },
            ...(opcoes.data?.etiquetas ?? []).map((e) => ({ valor: String(e.idEtiqueta), rotulo: e.titulo })),
          ]}
        />
        <FiltroDeEscolha
          rotulo="Disparos"
          valor={filtro.disparos}
          onChange={(disparos) => filtrar('disparos', disparos)}
          opcoes={opcoesDeDisparo(resumo.data?.nuncaDisparados)}
        />
        <MaisFiltros filtro={filtro} perguntas={opcoes.data?.perguntas ?? []} onFiltrar={filtrar} />
      </BarraDeFiltros>

      {isError && <FalhaAoCarregar mensagem="Não foi possível carregar os formulários." onTentarDeNovo={() => refetch()} />}

      <AvisoSucesso mensagem={aviso} onFechar={() => setAviso('')} />

      {mudarStatus.isError && !paraExcluir && (
        <p role="alert" className="rounded-lg bg-perigo-fundo px-4 py-2.5 text-sm text-perigo">
          {mudarStatus.error.message}
        </p>
      )}

      <TabelaDaLista
        rotulo="Formulários"
        colunas={COLUNAS}
        carregando={isPending}
        compacta
        vazio={
          data?.itens.length === 0 && (
            <ListaVazia
              mensagem={temFiltro ? 'Nenhum formulário com esses filtros.' : 'Nenhum formulário ainda.'}
              onLimparFiltros={temFiltro ? limparFiltros : undefined}
              acao={{ rotulo: 'Criar o primeiro formulário', para: '/formularios/criar' }}
            />
          )
        }
        rodape={data && data.total > 0 && <Paginacao resultado={data} onMudar={mudarPagina} />}
      >
        {data?.itens.map((formulario) => {
          const novo = formulario.idFormulario === destaque?.idDestaque
          const arquivado = formulario.status === StatusFormulario.Arquivado
          return (
            <LinhaDaLista key={formulario.idFormulario} destacada={novo}>
              <td className="min-w-52 py-2.5 pr-2.5 pl-4">
                <p className="font-medium leading-snug text-aero-800">
                  {formulario.titulo}
                  {novo && <SeloDeDestaque>{destaque?.rotulo}</SeloDeDestaque>}
                </p>
                {formulario.descricao && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-texto-suave">
                    <TextoRico texto={formulario.descricao} />
                  </p>
                )}
              </td>
              <td className="px-2.5 py-2.5">
                <StatusFormularioBadge status={formulario.status} />
              </td>
              <td className="px-2.5 py-2.5">
                {formulario.etiquetas.length ? (
                  <div className="flex max-w-36 flex-wrap gap-1.5 min-[1440px]:max-w-56">
                    {formulario.etiquetas.map((e) => (
                      <span key={e.idEtiqueta} title={e.titulo} className="inline-flex max-w-full">
                        <EtiquetaVisual titulo={e.titulo} cor={e.cor} />
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-texto-suave">Sem etiqueta</span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center whitespace-nowrap tabular-nums">
                {formulario.quantidadePerguntas ? (
                  <>
                    <span className="font-medium text-texto">{formulario.quantidadePerguntas}</span>
                    <span className="block text-mini text-texto-suave">~{formulario.minutosEstimados} min</span>
                  </>
                ) : (
                  <span className="text-texto-suave" aria-label="nenhuma">
                    —
                  </span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center">
                {formulario.quantidadeDisparos ? (
                  <>
                    <span className="font-medium tabular-nums text-texto">{formulario.quantidadeDisparos}</span>
                    {formulario.ultimoDisparo && (
                      <span className="block text-mini whitespace-nowrap text-texto-suave">
                        último {formatarData(formulario.ultimoDisparo)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-texto-suave" aria-label="nenhum">
                    —
                  </span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center whitespace-nowrap text-texto-suave tabular-nums">
                {formulario.enviosEntregues ? (
                  <>
                    <span className="font-medium text-texto">{formulario.respostasRecebidas}</span> de {formulario.enviosEntregues}
                  </>
                ) : (
                  <span aria-label="nenhuma">—</span>
                )}
              </td>
              <td className="px-2.5 py-2.5 whitespace-nowrap text-texto-suave tabular-nums">{formatarData(formulario.dataCriacao)}</td>
              <td className="w-px px-2 py-2">
                <AcoesDaLinha
                  nome={formulario.titulo}
                  editarEm={`/formularios/${formulario.idFormulario}/editar`}
                  onExcluir={() => abrirExclusao(formulario)}
                >
                  {formulario.quantidadeDisparos > 0 && (
                    <Link
                      to={`/resultados/${formulario.idFormulario}`}
                      aria-label={`Ver resultados de ${formulario.titulo}`}
                      title="Ver resultados"
                      className={classeBotaoDaLinha}
                    >
                      <ChartColumn size={15} aria-hidden="true" />
                    </Link>
                  )}
                  {formulario.status !== StatusFormulario.Rascunho && (
                    <button
                      type="button"
                      onClick={() => alternarArquivo(formulario)}
                      disabled={mudarStatus.isPending}
                      aria-label={`${arquivado ? 'Desarquivar' : 'Arquivar'} ${formulario.titulo}`}
                      title={arquivado ? 'Desarquivar' : 'Arquivar'}
                      className={classeBotaoDaLinha}
                    >
                      {arquivado ? <ArchiveRestore size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />}
                    </button>
                  )}
                </AcoesDaLinha>
              </td>
            </LinhaDaLista>
          )
        })}
      </TabelaDaLista>

      <ConfirmarExclusao
        aberto={paraExcluir !== null}
        titulo="Excluir formulário"
        nome={paraExcluir?.titulo ?? ''}
        pendente={excluir.isPending || mudarStatus.isPending}
        erro={excluir.isError ? excluir.error.message : mudarStatus.isError ? mudarStatus.error.message : undefined}
        bloqueio={
          paraExcluir && paraExcluir.quantidadeDisparos > 0 ? (
            <>
              <p className="font-semibold">Esse formulário não pode ser excluído.</p>
              <p className="mt-1">
                Ele já foi usado em {plural(paraExcluir.quantidadeDisparos, 'disparo', 'disparos')} e as respostas dos egressos dependem dele.
                {paraExcluir.status === StatusFormulario.Arquivado
                  ? ' Ele já está arquivado.'
                  : ' Você pode arquivar: ele sai das opções de disparo, mas as respostas continuam guardadas.'}
              </p>
            </>
          ) : undefined
        }
        alternativa={
          paraExcluir && paraExcluir.status !== StatusFormulario.Arquivado
            ? { rotulo: 'Arquivar', onClick: () => alternarArquivo(paraExcluir, () => setParaExcluir(null)) }
            : undefined
        }
        consequencia={
          <p>Ele nunca foi disparado. As perguntas dele continuam no banco de perguntas.</p>
        }
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
