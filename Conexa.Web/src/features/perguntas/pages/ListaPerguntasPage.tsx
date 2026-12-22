import { useState } from 'react'
import { Link } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { AcoesDaLinha, classeBotaoDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { BarraDeFiltros, CampoDeBusca, ChipsDeFiltro, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { Paginacao } from '@/shared/components/Paginacao'
import { LinhaDaLista, ListaVazia, SeloDeDestaque, TabelaDaLista } from '@/shared/components/TabelaDaLista'
import { TextoRico } from '@/shared/components/TextoRico'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { MaisFiltros } from '../components/MaisFiltros'
import { TipoPerguntaBadge } from '../components/TipoPerguntaBadge'
import { useExcluirPergunta, useMudarAtivacaoPergunta, usePergunta } from '../hooks/useEdicaoPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import { usePerguntas } from '../hooks/usePerguntas'
import { useResumoPerguntas } from '../hooks/useResumoPerguntas'
import type { FaixaUsos, FiltroPerguntas, PerguntaItem, SituacaoPergunta } from '../types'

const TAMANHO_PAGINA = 8

const FILTRO_INICIAL: FiltroPerguntas = { busca: '', situacao: 'ativas', tipos: [], idsEtiquetas: [], usos: 'qualquer' }

const OPCOES_SITUACAO: { valor: SituacaoPergunta; rotulo: string }[] = [
  { valor: 'ativas', rotulo: 'Ativas' },
  { valor: 'desativadas', rotulo: 'Desativadas' },
]

const COLUNAS = [
  { titulo: 'Pergunta' },
  { titulo: 'Tipo' },
  { titulo: 'Etiquetas' },
  { titulo: 'Formulários', centralizada: true },
  { titulo: 'Último envio' },
  { titulo: 'Criada em' },
  { titulo: 'Ações', oculta: true },
]

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

function opcoesDeUso(semUso?: number): { valor: FaixaUsos; rotulo: string }[] {
  return [
    { valor: 'qualquer', rotulo: 'Usadas ou não' },
    { valor: 'nenhum', rotulo: semUso === undefined ? 'Sem uso' : `Sem uso (${semUso})` },
    { valor: 'de1a2', rotulo: 'Em 1 a 2 formulários' },
    { valor: 'mais3', rotulo: 'Em 3 ou mais' },
  ]
}

export function ListaPerguntasPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [paraExcluir, setParaExcluir] = useState<PerguntaItem | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirPergunta()
  const mudarAtivacao = useMudarAtivacaoPergunta()
  const emUso = paraExcluir !== null && paraExcluir.usosEmFormularios > 0
  const detalhes = usePergunta(emUso ? paraExcluir.idPergunta : undefined)

  const { data, isPending, isError, refetch } = usePerguntas(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoPerguntas(filtro)
  const opcoes = useOpcoesPergunta()

  const temRecorte = JSON.stringify({ ...filtro, situacao: FILTRO_INICIAL.situacao }) !== JSON.stringify(FILTRO_INICIAL)
  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)

  function filtrar<K extends keyof FiltroPerguntas>(campo: K, valor: FiltroPerguntas[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function alternarEtiqueta(id: number) {
    const atuais = filtro.idsEtiquetas
    filtrar('idsEtiquetas', atuais.includes(id) ? atuais.filter((e) => e !== id) : [...atuais, id])
  }

  function abrirExclusao(pergunta: PerguntaItem) {
    excluir.reset()
    mudarAtivacao.reset()
    setParaExcluir(pergunta)
  }

  function voltarSePaginaEsvaziou() {
    if (data?.itens.length === 1 && pagina > 1) setPagina(pagina - 1)
  }

  function alternarAtivacao(pergunta: PerguntaItem, aoTerminar?: () => void) {
    const ativa = !pergunta.ativa
    mudarAtivacao.mutate(
      { id: pergunta.idPergunta, ativa },
      {
        onSuccess: () => {
          aoTerminar?.()
          setAviso(
            ativa
              ? 'A pergunta voltou para o banco.'
              : 'A pergunta foi desativada e não aparece mais no banco. Para trazer de volta, escolha “Desativadas” em Mostrar.',
          )
          voltarSePaginaEsvaziou()
        },
        onError: () => setAviso(''),
      },
    )
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idPergunta } = paraExcluir
    excluir.mutate(idPergunta, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso('A pergunta foi excluída do banco.')
        voltarSePaginaEsvaziou()
      },
    })
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  const total = resumo.data?.total
  const totalGeral = resumo.data?.totalGeral
  const contagem = total === undefined ? undefined : temRecorte ? `${total} de ${totalGeral}` : `${total} ${filtro.situacao === 'ativas' ? 'no banco' : 'fora do banco'}`

  return (
    <section className="space-y-4">
      <CabecalhoDaPagina
        titulo="Perguntas"
        contagem={contagem}
        onLimparFiltros={temFiltro ? limparFiltros : undefined}
        descricao="Perguntas prontas para entrar nos formulários."
        acao={{ rotulo: 'Nova pergunta', para: '/perguntas/criar' }}
      />

      <BarraDeFiltros
        faixa={
          <ChipsDeFiltro
            rotulo="Tipo de resposta"
            rotuloTodos="Todos os tipos"
            opcoes={Object.values(TipoPergunta).map((valor) => ({
              valor,
              rotulo: rotuloTipoPergunta[valor],
              contagem: resumo.data?.porTipo[valor],
            }))}
            selecionados={filtro.tipos}
            onChange={(tipos) => filtrar('tipos', tipos)}
          />
        }
      >
        <CampoDeBusca
          rotulo="Buscar pergunta"
          placeholder="Buscar pelo texto da pergunta"
          valor={filtro.busca}
          onChange={(busca) => filtrar('busca', busca)}
        />
        <FiltroSuspenso rotulo="Etiquetas" resumo={filtro.idsEtiquetas.length ? `Etiquetas (${filtro.idsEtiquetas.length})` : undefined}>
          <p className="px-2 pt-1 pb-2 text-xs text-texto-suave">Mostra perguntas com qualquer uma das marcadas.</p>
          {opcoes.data?.etiquetas.map((etiqueta) => (
            <label key={etiqueta.idEtiqueta} className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-papel-2">
              <input
                type="checkbox"
                checked={filtro.idsEtiquetas.includes(etiqueta.idEtiqueta)}
                onChange={() => alternarEtiqueta(etiqueta.idEtiqueta)}
                className="size-4 shrink-0 cursor-pointer accent-aero-700"
              />
              <EtiquetaVisual titulo={etiqueta.titulo} cor={etiqueta.cor} />
            </label>
          ))}
          {opcoes.data?.etiquetas.length === 0 && <p className="px-2 pb-2 text-sm text-texto-suave">Nenhuma etiqueta criada ainda.</p>}
        </FiltroSuspenso>
        <FiltroDeEscolha rotulo="Uso em formulários" valor={filtro.usos} onChange={(usos) => filtrar('usos', usos)} opcoes={opcoesDeUso(resumo.data?.semUso)} />
        <FiltroDeEscolha rotulo="Mostrar" valor={filtro.situacao} onChange={(situacao) => filtrar('situacao', situacao)} opcoes={OPCOES_SITUACAO} />
        <MaisFiltros filtro={filtro} formularios={opcoes.data?.formularios ?? []} onFiltrar={filtrar} />
      </BarraDeFiltros>

      {isError && <FalhaAoCarregar mensagem="Não foi possível carregar as perguntas." onTentarDeNovo={() => refetch()} />}

      <AvisoSucesso mensagem={aviso} onFechar={() => setAviso('')} />

      {mudarAtivacao.isError && !paraExcluir && (
        <p role="alert" className="rounded-lg bg-perigo-fundo px-4 py-2.5 text-sm text-perigo">
          {mudarAtivacao.error.message}
        </p>
      )}

      <TabelaDaLista
        rotulo="Perguntas"
        colunas={COLUNAS}
        carregando={isPending}
        compacta
        vazio={
          data?.itens.length === 0 && (
            <ListaVazia
              mensagem={temRecorte ? 'Nenhuma pergunta com esses filtros.' : temFiltro ? 'Nenhuma pergunta desativada.' : 'Nenhuma pergunta no banco ainda.'}
              onLimparFiltros={temFiltro ? limparFiltros : undefined}
              acao={{ rotulo: 'Criar a primeira pergunta', para: '/perguntas/criar' }}
            />
          )
        }
        rodape={data && data.total > 0 && <Paginacao resultado={data} onMudar={setPagina} />}
      >
        {data?.itens.map((pergunta) => {
          const nova = pergunta.idPergunta === destaque?.idDestaque
          return (
            <LinhaDaLista key={pergunta.idPergunta} destacada={nova}>
              <td className="w-[32%] min-w-64 py-2.5 pr-2.5 pl-4">
                <p className="leading-snug text-texto">
                  <TextoRico texto={pergunta.texto} />
                  {nova && <SeloDeDestaque>{destaque?.rotulo}</SeloDeDestaque>}
                </p>
                {pergunta.opcoes.length > 0 && (
                  <p className="mt-1 line-clamp-1 text-xs text-texto-suave">{pergunta.opcoes.join(' · ')}</p>
                )}
                {pergunta.escala && (
                  <p className="mt-1 text-xs text-texto-suave tabular-nums">
                    {pergunta.escala.minimo} a {pergunta.escala.maximo}
                  </p>
                )}
              </td>
              <td className="px-2.5 py-2.5">
                <TipoPerguntaBadge tipo={pergunta.tipo} />
                <p className="mt-0.5 text-xs text-texto-suave">{pergunta.obrigatoria ? 'Obrigatória' : 'Opcional'}</p>
              </td>
              <td className="px-2.5 py-2.5">
                {pergunta.etiquetas.length ? (
                  <div className="flex max-w-36 flex-wrap gap-1.5 min-[1440px]:max-w-56">
                    {pergunta.etiquetas.map((e) => (
                      <span key={e.idEtiqueta} title={e.titulo} className="inline-flex max-w-full">
                        <EtiquetaVisual titulo={e.titulo} cor={e.cor} />
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-texto-suave">Sem etiqueta</span>
                )}
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                {pergunta.usosEmFormularios ? (
                  <span className="font-medium text-texto">{pergunta.usosEmFormularios}</span>
                ) : (
                  <span className="text-texto-suave" aria-label="nenhum">
                    —
                  </span>
                )}
              </td>
              <td className="px-2.5 py-2.5 whitespace-nowrap text-texto tabular-nums">
                {pergunta.dataUltimoEnvio ? (
                  formatoData.format(new Date(pergunta.dataUltimoEnvio))
                ) : (
                  <span className="text-texto-suave" aria-label="nunca enviada">
                    —
                  </span>
                )}
              </td>
              <td className="px-2.5 py-2.5 whitespace-nowrap text-texto-suave tabular-nums">{formatoData.format(new Date(pergunta.dataCriacao))}</td>
              <td className="w-px px-2 py-2">
                <AcoesDaLinha
                  nome={textoSemFormatacao(pergunta.texto)}
                  editarEm={pergunta.ativa ? `/perguntas/${pergunta.idPergunta}/editar` : undefined}
                  onExcluir={() => abrirExclusao(pergunta)}
                >
                  <button
                    type="button"
                    onClick={() => alternarAtivacao(pergunta)}
                    disabled={mudarAtivacao.isPending}
                    aria-label={`${pergunta.ativa ? 'Desativar' : 'Reativar'} ${textoSemFormatacao(pergunta.texto)}`}
                    title={pergunta.ativa ? 'Desativar' : 'Reativar'}
                    className={classeBotaoDaLinha}
                  >
                    {pergunta.ativa ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  </button>
                </AcoesDaLinha>
              </td>
            </LinhaDaLista>
          )
        })}
      </TabelaDaLista>

      <ConfirmarExclusao
        aberto={paraExcluir !== null}
        titulo="Excluir pergunta"
        nome={paraExcluir ? textoSemFormatacao(paraExcluir.texto) : ''}
        pendente={excluir.isPending || mudarAtivacao.isPending}
        erro={excluir.isError ? excluir.error.message : mudarAtivacao.isError ? mudarAtivacao.error.message : undefined}
        alternativa={
          paraExcluir?.ativa ? { rotulo: 'Desativar', onClick: () => alternarAtivacao(paraExcluir, () => setParaExcluir(null)) } : undefined
        }
        bloqueio={
          emUso ? (
            <>
              <p className="font-semibold">Essa pergunta não pode ser excluída.</p>
              <p className="mt-1">
                Ela está nos formulários abaixo.
                {paraExcluir.ativa && ' Se for só para ela parar de aparecer no banco, use “Desativar”: os formulários continuam como estão.'}
              </p>
              <ul className="mt-2 space-y-1">
                {detalhes.isPending && <li className="h-4 w-2/3 animate-pulse rounded bg-pasta-200" />}
                {detalhes.data?.formularios.map((f) => (
                  <li key={f.idFormulario} className="flex items-center gap-2">
                    <span aria-hidden="true">•</span>
                    <span className="font-medium">{f.titulo}</span>
                    {f.disparado && <span className="text-xs">(já disparado)</span>}
                  </li>
                ))}
              </ul>
              <Link to="/formularios/lista" className="mt-3 inline-block font-semibold underline underline-offset-2">
                Ir para a lista de formulários
              </Link>
            </>
          ) : undefined
        }
        consequencia={<p>Ela sai do banco de perguntas e das etiquetas em que estiver.</p>}
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
