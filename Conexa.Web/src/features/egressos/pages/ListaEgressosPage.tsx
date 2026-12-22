import { rotuloEscolaridade, rotuloSituacao, Situacao } from '@/domain'
import { BarraDeFiltros, CampoDeBusca, ChipsDeFiltro, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { Paginacao } from '@/shared/components/Paginacao'
import { LinhaDaLista, ListaVazia, TabelaDaLista } from '@/shared/components/TabelaDaLista'
import { ContatoBadge } from '../components/ContatoBadge'
import { FichaEgressoPainel } from '../components/FichaEgressoPainel'
import { MaisFiltros } from '../components/MaisFiltros'
import { SituacaoBadge } from '../components/SituacaoBadge'
import { rotuloContato } from '../contato'
import { useEgressos } from '../hooks/useEgressos'
import { useFichaAberta } from '../hooks/useFichaAberta'
import { useFiltroEgressos } from '../hooks/useFiltroEgressos'
import { useOpcoesEgressos } from '../hooks/useOpcoesEgressos'
import { useResumoEgressos } from '../hooks/useResumoEgressos'
import type { StatusContato } from '../types'

const TAMANHO_PAGINA = 10

const COLUNAS = [
  { titulo: 'Egresso' },
  { titulo: 'Curso' },
  { titulo: 'Escolaridade' },
  { titulo: 'Período' },
  { titulo: 'Situação' },
  { titulo: 'Contato' },
  { titulo: 'Respostas' },
  { titulo: 'Último envio' },
]

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

const OPCOES_CONTATO = [
  { valor: '', rotulo: 'Qualquer contato' },
  ...(Object.keys(rotuloContato) as StatusContato[]).map((valor) => ({ valor, rotulo: rotuloContato[valor] })),
]

function resumoDoPeriodo(de?: string, ate?: string) {
  if (de && ate) return de === ate ? de : `${de} a ${ate}`
  if (de) return `Desde ${de}`
  return ate ? `Até ${ate}` : undefined
}

function paraNumero(valor: string) {
  return valor ? Number(valor) : undefined
}

function iniciais(nome: string) {
  const partes = nome.split(' ')
  return (partes[0][0] + (partes.at(-1)?.[0] ?? '')).toUpperCase()
}

export function ListaEgressosPage() {
  const opcoes = useOpcoesEgressos()
  const { filtro, pagina, temFiltro, filtrar, limparFiltros, mudarPagina } = useFiltroEgressos(opcoes.data?.etiquetas)
  const { idAberto, abrirFicha, fecharFicha } = useFichaAberta()

  const { data, isPending, isError, refetch } = useEgressos(filtro, { pagina, tamanho: TAMANHO_PAGINA })
  const resumo = useResumoEgressos(filtro)

  const periodos = opcoes.data?.periodosLetivos ?? []

  const total = resumo.data?.total
  const totalGeral = resumo.data?.totalGeral
  const contagem = total === undefined ? undefined : temFiltro ? `${total} de ${totalGeral}` : `${total} no total`

  return (
    <section className="space-y-4">
      <CabecalhoDaPagina
        titulo="Egressos"
        contagem={contagem}
        onLimparFiltros={temFiltro ? limparFiltros : undefined}
        descricao="Ex-alunos vindos do sistema acadêmico. Clique num nome para abrir a ficha."
        acao={{ rotulo: 'Novo disparo' }}
      />

      <BarraDeFiltros
        faixa={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ChipsDeFiltro
              rotulo="Situação"
              rotuloTodos="Todas"
              opcoes={Object.values(Situacao).map((valor) => ({
                valor,
                rotulo: rotuloSituacao[valor],
                contagem: resumo.data?.porSituacao[valor],
              }))}
              selecionados={filtro.situacoes}
              onChange={(situacoes) => filtrar('situacoes', situacoes)}
            />
            <div className="ml-auto w-44">
              <MaisFiltros filtro={filtro} disparos={opcoes.data?.disparos ?? []} onFiltrar={filtrar} />
            </div>
          </div>
        }
      >
        <CampoDeBusca
          rotulo="Buscar por nome ou matrícula"
          placeholder="Nome ou matrícula"
          valor={filtro.busca}
          onChange={(busca) => filtrar('busca', busca)}
        />
        <FiltroDeEscolha
          rotulo="Curso"
          valor={String(filtro.idCurso ?? '')}
          onChange={(valor) => filtrar('idCurso', paraNumero(valor))}
          opcoes={[
            { valor: '', rotulo: 'Todos os cursos' },
            ...(opcoes.data?.cursos ?? []).map((curso) => ({ valor: String(curso.idCurso), rotulo: curso.nome })),
          ]}
        />
        <FiltroDeEscolha
          rotulo="Etiqueta"
          valor={String(filtro.idEtiqueta ?? '')}
          onChange={(valor) => filtrar('idEtiqueta', paraNumero(valor))}
          opcoes={[
            { valor: '', rotulo: 'Todas as etiquetas' },
            ...(opcoes.data?.etiquetas ?? []).map((etiqueta) => ({ valor: String(etiqueta.idEtiqueta), rotulo: etiqueta.titulo })),
          ]}
        />
        <FiltroDeEscolha
          rotulo="Contato"
          valor={filtro.contato ?? ''}
          onChange={(valor) => filtrar('contato', (valor || undefined) as StatusContato | undefined)}
          opcoes={OPCOES_CONTATO}
        />
        <FiltroSuspenso rotulo="Período" resumo={resumoDoPeriodo(filtro.periodoDe, filtro.periodoAte)}>
          <FiltroDeEscolha
            rotuloVisivel
            rotulo="A partir de"
            valor={filtro.periodoDe ?? ''}
            onChange={(valor) => filtrar('periodoDe', valor || undefined)}
            opcoes={[
              { valor: '', rotulo: 'Qualquer período' },
              ...periodos.map((p) => ({ valor: p, rotulo: p, indisponivel: Boolean(filtro.periodoAte) && p > filtro.periodoAte! })),
            ]}
          />
          <FiltroDeEscolha
            rotuloVisivel
            rotulo="Até"
            valor={filtro.periodoAte ?? ''}
            onChange={(valor) => filtrar('periodoAte', valor || undefined)}
            opcoes={[
              { valor: '', rotulo: 'Qualquer período' },
              ...periodos.map((p) => ({ valor: p, rotulo: p, indisponivel: Boolean(filtro.periodoDe) && p < filtro.periodoDe! })),
            ]}
          />
        </FiltroSuspenso>
      </BarraDeFiltros>

      {isError && <FalhaAoCarregar mensagem="Não foi possível carregar os egressos." onTentarDeNovo={() => refetch()} />}

      <TabelaDaLista
        rotulo="Egressos"
        colunas={COLUNAS}
        carregando={isPending}
        compacta
        vazio={
          data?.itens.length === 0 && (
            <ListaVazia
              mensagem={temFiltro ? 'Nenhum egresso com esses filtros.' : 'Nenhum egresso cadastrado ainda.'}
              onLimparFiltros={temFiltro ? limparFiltros : undefined}
            />
          )
        }
        rodape={data && data.total > 0 && <Paginacao resultado={data} onMudar={mudarPagina} />}
      >
        {data?.itens.map((egresso) => (
          <LinhaDaLista key={egresso.idPessoa} selecionada={egresso.idPessoa === idAberto}>
            <td className="py-2.5 pr-2.5 pl-4">
              <button type="button" onClick={() => abrirFicha(egresso.idPessoa)} className="group flex cursor-pointer items-center gap-3 text-left">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-aero-100 text-mini font-semibold text-aero-700">
                  {iniciais(egresso.nome)}
                </span>
                <span className="leading-tight">
                  <span className="block font-medium text-texto underline-offset-2 group-hover:text-aero-700 group-hover:underline">
                    {egresso.nome}
                  </span>
                  <span className="text-xs text-texto-suave tabular-nums">{egresso.matricula}</span>
                </span>
              </button>
            </td>
            <td className="px-2.5 py-2.5 align-middle text-texto">{egresso.curso}</td>
            <td className="px-2.5 py-2.5 align-middle whitespace-nowrap text-texto-suave">{rotuloEscolaridade[egresso.escolaridade]}</td>
            <td className="px-2.5 py-2.5 align-middle text-texto-suave tabular-nums">{egresso.periodoLetivo}</td>
            <td className="px-2.5 py-2.5 align-middle">
              <SituacaoBadge situacao={egresso.situacao} />
            </td>
            <td className="px-2.5 py-2.5 align-middle">
              <ContatoBadge contato={egresso.contato} />
            </td>
            <td className="px-2.5 py-2.5 align-middle whitespace-nowrap text-texto tabular-nums">
              {egresso.formulariosRecebidos ? `${egresso.formulariosRespondidos} de ${egresso.formulariosRecebidos}` : '—'}
            </td>
            <td className="px-2.5 py-2.5 align-middle whitespace-nowrap text-texto-suave tabular-nums">
              {egresso.dataUltimoEnvio ? formatoData.format(new Date(egresso.dataUltimoEnvio)) : '—'}
            </td>
          </LinhaDaLista>
        ))}
      </TabelaDaLista>

      <FichaEgressoPainel idPessoa={idAberto} onFechar={fecharFicha} />
    </section>
  )
}
