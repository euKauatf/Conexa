import { Escolaridade, rotuloEscolaridade, rotuloTurno, rotuloUnidade, Turno, Unidade } from '@/domain'
import { FiltroDeData, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import type { FiltroEgressos, OpcoesEgressos } from '../types'

interface MaisFiltrosProps {
  filtro: FiltroEgressos
  disparos: OpcoesEgressos['disparos']
  onFiltrar: <K extends keyof FiltroEgressos>(campo: K, valor: FiltroEgressos[K]) => void
}

function opcoesDe<T extends number>(valores: Record<string, T>, rotulos: Record<T, string>, todos: string) {
  return [{ valor: '', rotulo: todos }, ...Object.values(valores).map((valor) => ({ valor: String(valor), rotulo: rotulos[valor] }))]
}

const OPCOES_UNIDADE = opcoesDe(Unidade, rotuloUnidade, 'Todas as unidades')
const OPCOES_TURNO = opcoesDe(Turno, rotuloTurno, 'Todos os turnos')
const OPCOES_ESCOLARIDADE = opcoesDe(Escolaridade, rotuloEscolaridade, 'Todas as escolaridades')

function paraNumero<T extends number>(valor: string): T | undefined {
  return valor ? (Number(valor) as T) : undefined
}

export function MaisFiltros({ filtro, disparos, onFiltrar }: MaisFiltrosProps) {
  const { unidade, turno, escolaridade, idDisparo, ultimoEnvio } = filtro
  const ativos = [unidade, turno, escolaridade, idDisparo, ultimoEnvio].filter((valor) => valor !== undefined).length

  return (
    <FiltroSuspenso rotulo="Mais filtros" resumo={ativos ? `Mais filtros (${ativos})` : undefined}>
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Disparo recebido"
        valor={String(idDisparo ?? '')}
        onChange={(valor) => onFiltrar('idDisparo', paraNumero(valor))}
        opcoes={[
          { valor: '', rotulo: 'Qualquer disparo' },
          ...disparos.map((disparo) => ({ valor: String(disparo.idDisparo), rotulo: disparo.nome })),
        ]}
      />
      {idDisparo !== undefined && <p className="px-2 pb-1 text-xs text-texto-suave">Contato, respostas e último envio consideram só este disparo.</p>}
      <FiltroDeData rotulo="Último envio" intervalo={ultimoEnvio} onChange={(intervalo) => onFiltrar('ultimoEnvio', intervalo)} />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Unidade"
        valor={String(unidade ?? '')}
        onChange={(valor) => onFiltrar('unidade', paraNumero<Unidade>(valor))}
        opcoes={OPCOES_UNIDADE}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Turno"
        valor={String(turno ?? '')}
        onChange={(valor) => onFiltrar('turno', paraNumero<Turno>(valor))}
        opcoes={OPCOES_TURNO}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Escolaridade"
        valor={String(escolaridade ?? '')}
        onChange={(valor) => onFiltrar('escolaridade', paraNumero<Escolaridade>(valor))}
        opcoes={OPCOES_ESCOLARIDADE}
      />
    </FiltroSuspenso>
  )
}
