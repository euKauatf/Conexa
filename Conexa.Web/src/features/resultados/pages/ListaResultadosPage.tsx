import { useState } from 'react'
import { Link } from 'react-router'
import { ChartColumn, ShieldCheck } from 'lucide-react'
import { StatusFormularioBadge } from '@/features/formularios/components/StatusFormularioBadge'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { LinhaDaLista, ListaVazia, TabelaDaLista } from '@/shared/components/TabelaDaLista'
import { FiltrosDaLista } from '../components/FiltrosDaLista'
import { percentual } from '../formatos'
import { useListaDeResultados } from '../hooks/useResultados'
import type { FiltroListaResultados } from '../types'

const FILTRO_INICIAL: FiltroListaResultados = { busca: '' }

const COLUNAS = [
  { titulo: 'Formulário' },
  { titulo: 'Status' },
  { titulo: 'Disparos', centralizada: true },
  { titulo: 'Último disparo' },
  { titulo: 'Prazo' },
  { titulo: 'Respostas', centralizada: true },
  { titulo: 'Taxa de resposta' },
  { titulo: 'Ações', oculta: true },
]

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

export function ListaResultadosPage() {
  const [filtro, setFiltro] = useState(FILTRO_INICIAL)
  const { data, isPending, isError, refetch } = useListaDeResultados(filtro)
  const temFiltro = JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL)
  const limparFiltros = () => setFiltro(FILTRO_INICIAL)
  const itens = data ?? []
  const entregues = itens.reduce((soma, item) => soma + item.entregues, 0)
  const respondidos = itens.reduce((soma, item) => soma + item.respondidos, 0)

  return (
    <section className="space-y-4">
      <CabecalhoDaPagina
        rotulo="Respostas anônimas"
        titulo="Resultados"
        onLimparFiltros={temFiltro ? limparFiltros : undefined}
        descricao={
          <p className="flex items-center gap-1.5">
            <ShieldCheck size={15} className="shrink-0 text-ok" aria-hidden="true" />
            As respostas são anônimas: nenhuma tela ou arquivo diz quem respondeu.
          </p>
        }
      />

      <FiltrosDaLista filtro={filtro} onFiltrar={(campo, valor) => setFiltro((atual) => ({ ...atual, [campo]: valor }))} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <FichaIndice rotulo="Formulários" valor={data ? itens.length : '—'} detalhe="já disparados" ordem={0} />
        <FichaIndice rotulo="Entregues" valor={data ? entregues : '—'} detalhe="envios que chegaram" ordem={1} />
        <FichaIndice rotulo="Respostas" valor={data ? respondidos : '—'} detalhe="em todos os disparos" ordem={2} />
        <FichaIndice
          rotulo="Taxa geral"
          valor={data ? percentual(respondidos, entregues) : '—'}
          detalhe="dos envios entregues"
          ordem={3}
        />
      </div>

      {isError && !data && <FalhaAoCarregar mensagem="Não foi possível carregar os resultados." onTentarDeNovo={() => refetch()} />}

      <TabelaDaLista
        rotulo="Resultados por formulário"
        colunas={COLUNAS}
        carregando={isPending}
        compacta
        vazio={
          data?.length === 0 && (
            <ListaVazia
              mensagem={
                temFiltro
                  ? 'Nenhum formulário com esses filtros.'
                  : 'Nenhum formulário foi disparado ainda. Os resultados aparecem aqui depois do primeiro disparo.'
              }
              onLimparFiltros={temFiltro ? limparFiltros : undefined}
            />
          )
        }
      >
        {itens.map((item) => (
          <LinhaDaLista key={item.idFormulario}>
            <td className="py-2.5 pr-2.5 pl-4">
              <Link to={`/resultados/${item.idFormulario}`} className="font-medium leading-snug text-aero-800 hover:underline">
                {item.titulo}
              </Link>
            </td>
            <td className="px-2.5 py-2.5">
              <StatusFormularioBadge status={item.status} />
            </td>
            <td className="px-2 py-2.5 text-center font-medium text-texto tabular-nums">{item.quantidadeDisparos}</td>
            <td className="px-2.5 py-2.5 whitespace-nowrap text-texto-suave tabular-nums">{formatoData.format(new Date(item.ultimoDisparo))}</td>
            <td className="px-2.5 py-2.5 whitespace-nowrap">
              <span className={item.recebendoRespostas ? 'font-medium text-ok' : 'text-texto-suave'}>
                {item.recebendoRespostas ? 'Aberto' : 'Encerrado'}
              </span>
              <span className="block text-xs text-texto-suave tabular-nums">
                {item.recebendoRespostas ? 'até' : 'em'} {formatoData.format(new Date(item.prazoFinal))}
              </span>
            </td>
            <td className="px-2 py-2.5 text-center whitespace-nowrap text-texto-suave tabular-nums">
              <strong className="font-medium text-texto">{item.respondidos}</strong> de {item.entregues}
              {item.pessoas !== item.respondidos && (
                <p className="mt-0.5 text-xs">
                  de {item.pessoas} {item.pessoas === 1 ? 'pessoa' : 'pessoas'}
                </p>
              )}
            </td>
            <td className="min-w-36 px-2.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-papel-3" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-aero-600"
                    style={{ width: `${item.entregues ? (item.respondidos / item.entregues) * 100 : 0}%` }}
                  />
                </div>
                <span className="w-10 text-right font-medium text-aero-800 tabular-nums">{percentual(item.respondidos, item.entregues)}</span>
              </div>
            </td>
            <td className="w-px px-3 py-2">
              <Link
                to={`/resultados/${item.idFormulario}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-borda-forte bg-campo px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-aero-800 transition-colors hover:border-aero-400"
              >
                <ChartColumn size={14} aria-hidden="true" />
                Ver resultados
              </Link>
            </td>
          </LinhaDaLista>
        ))}
      </TabelaDaLista>
    </section>
  )
}
