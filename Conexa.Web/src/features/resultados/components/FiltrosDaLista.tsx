import { rotuloStatusFormulario, StatusFormulario } from '@/domain'
import { BarraDeFiltros, CampoDeBusca, FiltroDeData, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import type { Coleta, FaixaTaxa, FiltroListaResultados } from '../types'

interface FiltrosDaListaProps {
  filtro: FiltroListaResultados
  onFiltrar: <K extends keyof FiltroListaResultados>(campo: K, valor: FiltroListaResultados[K]) => void
}

const OPCOES_STATUS = [
  { valor: '', rotulo: 'Qualquer status' },
  ...[StatusFormulario.Publicado, StatusFormulario.Arquivado].map((valor) => ({ valor: String(valor), rotulo: rotuloStatusFormulario[valor] })),
]

const OPCOES_COLETA: { valor: Coleta | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'Abertos ou encerrados' },
  { valor: 'aberta', rotulo: 'Recebendo respostas' },
  { valor: 'encerrada', rotulo: 'Prazo encerrado' },
]

const OPCOES_TAXA: { valor: FaixaTaxa | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'Qualquer taxa' },
  { valor: 'ate25', rotulo: 'Menos de 25%' },
  { valor: 'de25a50', rotulo: 'De 25% a 50%' },
  { valor: 'mais50', rotulo: 'Mais de 50%' },
]

export function FiltrosDaLista({ filtro, onFiltrar }: FiltrosDaListaProps) {
  const { busca, status, coleta, taxa, ultimoDisparo } = filtro
  const ativos = [taxa, ultimoDisparo].filter((valor) => valor !== undefined).length

  return (
    <BarraDeFiltros>
      <CampoDeBusca
        rotulo="Buscar formulário"
        placeholder="Buscar pelo título do formulário"
        valor={busca}
        onChange={(valor) => onFiltrar('busca', valor)}
      />
      <FiltroDeEscolha
        rotulo="Status do formulário"
        valor={String(status ?? '')}
        onChange={(valor) => onFiltrar('status', valor ? (Number(valor) as StatusFormulario) : undefined)}
        opcoes={OPCOES_STATUS}
      />
      <FiltroDeEscolha
        rotulo="Prazo para responder"
        valor={coleta ?? ''}
        onChange={(valor) => onFiltrar('coleta', valor || undefined)}
        opcoes={OPCOES_COLETA}
      />
      <FiltroSuspenso rotulo="Mais filtros" resumo={ativos ? `Mais filtros (${ativos})` : undefined}>
        <FiltroDeEscolha
          rotuloVisivel
          rotulo="Taxa de resposta"
          valor={taxa ?? ''}
          onChange={(valor) => onFiltrar('taxa', valor || undefined)}
          opcoes={OPCOES_TAXA}
        />
        <FiltroDeData rotulo="Último disparo" intervalo={ultimoDisparo} onChange={(intervalo) => onFiltrar('ultimoDisparo', intervalo)} />
      </FiltroSuspenso>
    </BarraDeFiltros>
  )
}
