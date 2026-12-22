import { useState } from 'react'
import { rotuloSituacao, rotuloTipoEtiqueta, TipoEtiqueta } from '@/domain'
import { AcoesDaLinha } from '@/shared/components/AcoesDaLinha'
import { AvisoSucesso } from '@/shared/components/AvisoSucesso'
import { BarraDeFiltros, CampoDeBusca, ChipsDeFiltro, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { ConfirmarExclusao } from '@/shared/components/ConfirmarExclusao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { Paginacao } from '@/shared/components/Paginacao'
import { LinhaDaLista, ListaVazia, SeloDeDestaque, TabelaDaLista } from '@/shared/components/TabelaDaLista'
import { useDestaque } from '@/shared/hooks/useDestaque'
import { plural } from '@/shared/utils/texto'
import { EtiquetaVisual } from '../components/EtiquetaVisual'
import { MaisFiltros } from '../components/MaisFiltros'
import { useExcluirEtiqueta } from '../hooks/useEdicaoEtiqueta'
import { useEtiquetas } from '../hooks/useEtiquetas'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import { useResumoEtiquetas } from '../hooks/useResumoEtiquetas'
import type { EtiquetaResumo, FaixaEgressos, FiltroEtiquetas, FiltroUso } from '../types'

const TAMANHO_PAGINA = 8

const FILTRO_INICIAL: FiltroEtiquetas = {
  busca: '',
  perguntas: 'qualquer',
  formularios: 'qualquer',
  disparos: 'qualquer',
  egressos: 'qualquer',
}

const OPCOES_USO: { valor: FiltroUso; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer' },
  { valor: 'com', rotulo: 'Com uso' },
  { valor: 'sem', rotulo: 'Sem uso' },
]

const OPCOES_EGRESSOS: { valor: FaixaEgressos; rotulo: string }[] = [
  { valor: 'qualquer', rotulo: 'Qualquer público' },
  { valor: 'nenhum', rotulo: 'Nenhum egresso' },
  { valor: 'ate5', rotulo: '1 a 5 egressos' },
  { valor: 'de6a10', rotulo: '6 a 10 egressos' },
  { valor: 'mais10', rotulo: 'Mais de 10 egressos' },
]

const FILTROS_DE_USO = [
  { campo: 'perguntas', rotulo: 'Em perguntas' },
  { campo: 'formularios', rotulo: 'Em formulários' },
  { campo: 'disparos', rotulo: 'Em disparos' },
] as const

const COLUNAS = [
  { titulo: 'Etiqueta' },
  { titulo: 'Público' },
  { titulo: 'Perguntas', centralizada: true },
  { titulo: 'Formulários', centralizada: true },
  { titulo: 'Disparos', centralizada: true },
  { titulo: 'Egressos', centralizada: true },
  { titulo: 'Último disparo' },
  { titulo: 'Criada em' },
  { titulo: 'Ações', oculta: true },
]

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

function Contagem({ valor }: { valor: number }) {
  return valor === 0 ? (
    <span className="text-texto-suave" aria-label="nenhum">
      —
    </span>
  ) : (
    <span className="font-medium text-texto">{valor}</span>
  )
}

function consequenciaDaExclusao(etiqueta: EtiquetaResumo | null) {
  if (!etiqueta) return ''
  const usos = [
    etiqueta.usosEmPerguntas > 0 && plural(etiqueta.usosEmPerguntas, 'pergunta', 'perguntas'),
    etiqueta.usosEmFormularios > 0 && plural(etiqueta.usosEmFormularios, 'formulário', 'formulários'),
  ].filter(Boolean)
  if (usos.length === 0) return 'Ela não está em nenhuma pergunta ativa nem formulário.'
  return `Ela sai de ${usos.join(' e ')}, que continuam existindo.`
}

export function ListaEtiquetasPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const [pagina, setPagina] = useState(1)
  const [paraExcluir, setParaExcluir] = useState<EtiquetaResumo | null>(null)
  const destaque = useDestaque()
  const [aviso, setAviso] = useState(destaque?.mensagem ?? '')
  const excluir = useExcluirEtiqueta()

  const { data, isPending, isError, refetch } = useEtiquetas(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoEtiquetas(filtro)
  const opcoes = useOpcoesEtiqueta()

  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)

  const soSemUso = filtro.perguntas === 'sem' && filtro.formularios === 'sem' && filtro.disparos === 'sem'

  function alternarSemUso() {
    const uso = soSemUso ? 'qualquer' : 'sem'
    setFiltro((atual) => ({ ...atual, perguntas: uso, formularios: uso, disparos: uso }))
    setPagina(1)
  }

  function abrirExclusao(etiqueta: EtiquetaResumo) {
    excluir.reset()
    setParaExcluir(etiqueta)
  }

  function confirmarExclusao() {
    if (!paraExcluir) return
    const { idEtiqueta, titulo } = paraExcluir
    excluir.mutate(idEtiqueta, {
      onSuccess: () => {
        setParaExcluir(null)
        setAviso(`A etiqueta “${titulo}” foi excluída.`)
        if (data?.itens.length === 1 && pagina > 1) setPagina(pagina - 1)
      },
    })
  }

  function filtrar<K extends keyof FiltroEtiquetas>(campo: K, valor: FiltroEtiquetas[K]) {
    setFiltro((atual) => ({ ...atual, [campo]: valor }))
    setPagina(1)
  }

  function limparFiltros() {
    setFiltro(FILTRO_INICIAL)
    setPagina(1)
  }

  const total = resumo.data?.total
  const contagem = total === undefined ? undefined : temFiltro ? `${total} de ${resumo.data?.totalGeral}` : `${total} no total`
  const usosFiltrados = FILTROS_DE_USO.filter(({ campo }) => filtro[campo] !== 'qualquer').length
  const resumoDoUso = soSemUso ? 'Sem nenhum uso' : usosFiltrados ? `Uso (${usosFiltrados})` : undefined

  return (
    <section className="space-y-4">
      <CabecalhoDaPagina
        titulo="Etiquetas"
        contagem={contagem}
        onLimparFiltros={temFiltro ? limparFiltros : undefined}
        descricao="Públicos salvos para montar formulários e disparos."
        acao={{ rotulo: 'Nova etiqueta', para: '/etiquetas/criar' }}
      />

      <BarraDeFiltros
        faixa={
          <ChipsDeFiltro
            rotulo="Tipo"
            rotuloTodos="Todos os tipos"
            opcoes={[
              { valor: TipoEtiqueta.Generica, rotulo: rotuloTipoEtiqueta[TipoEtiqueta.Generica], contagem: resumo.data?.genericas },
              { valor: TipoEtiqueta.Especifica, rotulo: rotuloTipoEtiqueta[TipoEtiqueta.Especifica], contagem: resumo.data?.especificas },
            ]}
            selecionados={filtro.tipo === undefined ? [] : [filtro.tipo]}
            onChange={(tipos) => filtrar('tipo', tipos.at(-1))}
          />
        }
      >
        <CampoDeBusca
          rotulo="Buscar etiqueta"
          placeholder="Buscar por título ou descrição"
          valor={filtro.busca}
          onChange={(busca) => filtrar('busca', busca)}
        />
        <FiltroDeEscolha
          rotulo="Curso"
          valor={String(filtro.idCurso ?? '')}
          onChange={(valor) => filtrar('idCurso', valor ? Number(valor) : undefined)}
          opcoes={[
            { valor: '', rotulo: 'Todos os cursos' },
            ...(opcoes.data?.cursos ?? []).map((curso) => ({ valor: String(curso.idCurso), rotulo: curso.nome })),
          ]}
        />
        <FiltroSuspenso rotulo="Usadas ou não" resumo={resumoDoUso}>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-md p-2 text-sm hover:bg-papel-2">
            <input type="checkbox" checked={soSemUso} onChange={alternarSemUso} className="size-4 shrink-0 cursor-pointer accent-aero-700" />
            Sem nenhum uso{resumo.data && ` (${resumo.data.semUso})`}
          </label>
          {FILTROS_DE_USO.map(({ campo, rotulo }) => (
            <FiltroDeEscolha
              key={campo}
              rotuloVisivel
              rotulo={rotulo}
              valor={filtro[campo]}
              onChange={(uso) => filtrar(campo, uso)}
              opcoes={OPCOES_USO}
            />
          ))}
        </FiltroSuspenso>
        <FiltroDeEscolha
          rotulo="Quantidade de egressos"
          valor={filtro.egressos}
          onChange={(egressos) => filtrar('egressos', egressos)}
          opcoes={OPCOES_EGRESSOS}
        />
        <MaisFiltros filtro={filtro} periodosLetivos={opcoes.data?.periodosLetivos ?? []} onFiltrar={filtrar} />
      </BarraDeFiltros>

      {isError && <FalhaAoCarregar mensagem="Não foi possível carregar as etiquetas." onTentarDeNovo={() => refetch()} />}

      <AvisoSucesso mensagem={aviso} onFechar={() => setAviso('')} />

      <TabelaDaLista
        rotulo="Etiquetas"
        colunas={COLUNAS}
        carregando={isPending}
        compacta
        vazio={
          data?.itens.length === 0 && (
            <ListaVazia
              mensagem={temFiltro ? 'Nenhuma etiqueta com esses filtros.' : 'Nenhuma etiqueta criada ainda.'}
              onLimparFiltros={temFiltro ? limparFiltros : undefined}
              acao={{ rotulo: 'Criar a primeira etiqueta', para: '/etiquetas/criar' }}
            />
          )
        }
        rodape={data && data.total > 0 && <Paginacao resultado={data} onMudar={setPagina} />}
      >
        {data?.itens.map((etiqueta) => {
          const nova = etiqueta.idEtiqueta === destaque?.idDestaque
          return (
            <LinhaDaLista key={etiqueta.idEtiqueta} destacada={nova}>
              <td className="max-w-60 py-2.5 pr-2.5 pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  <EtiquetaVisual titulo={etiqueta.titulo} cor={etiqueta.cor} />
                  {nova && <SeloDeDestaque>{destaque?.rotulo}</SeloDeDestaque>}
                </div>
                <p title={etiqueta.descricao} className="mt-1 line-clamp-1 text-xs text-texto-suave">
                  <span className="font-medium text-texto">{rotuloTipoEtiqueta[etiqueta.tipo]}</span>
                  {etiqueta.descricao && ` · ${etiqueta.descricao}`}
                </p>
              </td>
              <td className="w-[24%] px-2.5 py-2.5 text-xs">
                <p className="text-texto">{etiqueta.nomesCursos.length ? etiqueta.nomesCursos.join(', ') : 'Todos os cursos'}</p>
                <p className="text-texto-suave tabular-nums">
                  {etiqueta.situacoes.map((s) => rotuloSituacao[s]).join(', ')}
                  {etiqueta.periodosLetivos.length > 0 && ` · ${etiqueta.periodosLetivos.join(', ')}`}
                </p>
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                <Contagem valor={etiqueta.usosEmPerguntas} />
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                <Contagem valor={etiqueta.usosEmFormularios} />
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                <Contagem valor={etiqueta.usosEmDisparos} />
              </td>
              <td className="px-2 py-2.5 text-center tabular-nums">
                <Contagem valor={etiqueta.quantidadeEgressos} />
              </td>
              <td className="px-2.5 py-2.5 whitespace-nowrap text-texto tabular-nums">
                {etiqueta.ultimoDisparo ? (
                  formatoData.format(new Date(etiqueta.ultimoDisparo))
                ) : (
                  <span className="text-texto-suave" aria-label="nunca disparada">
                    —
                  </span>
                )}
              </td>
              <td className="px-2.5 py-2.5 whitespace-nowrap text-texto-suave tabular-nums">{formatoData.format(new Date(etiqueta.dataCriacao))}</td>
              <td className="w-px px-2 py-2">
                <AcoesDaLinha
                  nome={etiqueta.titulo}
                  editarEm={`/etiquetas/${etiqueta.idEtiqueta}/editar`}
                  onExcluir={() => abrirExclusao(etiqueta)}
                />
              </td>
            </LinhaDaLista>
          )
        })}
      </TabelaDaLista>

      <ConfirmarExclusao
        aberto={paraExcluir !== null}
        titulo="Excluir etiqueta"
        nome={paraExcluir?.titulo ?? ''}
        pendente={excluir.isPending}
        erro={excluir.isError ? excluir.error.message : undefined}
        bloqueio={
          paraExcluir && paraExcluir.usosEmDisparos > 0 ? (
            <>
              <p className="font-semibold">Essa etiqueta não pode ser excluída.</p>
              <p className="mt-1">
                Ela foi usada em {plural(paraExcluir.usosEmDisparos, 'disparo', 'disparos')} e precisa continuar no histórico para explicar quem recebeu cada formulário.
              </p>
            </>
          ) : undefined
        }
        consequencia={<p>{consequenciaDaExclusao(paraExcluir)}</p>}
        onConfirmar={confirmarExclusao}
        onFechar={() => setParaExcluir(null)}
      />
    </section>
  )
}
