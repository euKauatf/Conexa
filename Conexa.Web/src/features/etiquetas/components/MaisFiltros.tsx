import { rotuloSituacao, Situacao } from '@/domain'
import { FiltroDeData, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import type { FiltroEtiquetas } from '../types'

interface MaisFiltrosProps {
  filtro: FiltroEtiquetas
  periodosLetivos: string[]
  onFiltrar: <K extends keyof FiltroEtiquetas>(campo: K, valor: FiltroEtiquetas[K]) => void
}

const OPCOES_SITUACAO = [
  { valor: '', rotulo: 'Qualquer situação' },
  ...Object.values(Situacao).map((valor) => ({ valor: String(valor), rotulo: rotuloSituacao[valor] })),
]

export function MaisFiltros({ filtro, periodosLetivos, onFiltrar }: MaisFiltrosProps) {
  const { situacao, periodoLetivo, ultimoDisparo, criacao } = filtro
  const ativos = [situacao, periodoLetivo, ultimoDisparo, criacao].filter((valor) => valor !== undefined).length

  return (
    <FiltroSuspenso rotulo="Mais filtros" resumo={ativos ? `Mais filtros (${ativos})` : undefined}>
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Situação do público"
        valor={String(situacao ?? '')}
        onChange={(valor) => onFiltrar('situacao', valor ? (Number(valor) as Situacao) : undefined)}
        opcoes={OPCOES_SITUACAO}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Período letivo do público"
        valor={periodoLetivo ?? ''}
        onChange={(valor) => onFiltrar('periodoLetivo', valor || undefined)}
        opcoes={[{ valor: '', rotulo: 'Qualquer período' }, ...periodosLetivos.map((p) => ({ valor: p, rotulo: p }))]}
      />
      <FiltroDeData rotulo="Último disparo" intervalo={ultimoDisparo} onChange={(intervalo) => onFiltrar('ultimoDisparo', intervalo)} />
      <FiltroDeData rotulo="Criada em" intervalo={criacao} onChange={(intervalo) => onFiltrar('criacao', intervalo)} />
    </FiltroSuspenso>
  )
}
