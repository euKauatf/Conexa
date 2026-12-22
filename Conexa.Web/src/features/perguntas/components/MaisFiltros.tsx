import { FiltroDeData, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import type { EnvioDaPergunta, FiltroPerguntas, OpcoesPergunta } from '../types'

interface MaisFiltrosProps {
  filtro: FiltroPerguntas
  formularios: OpcoesPergunta['formularios']
  onFiltrar: <K extends keyof FiltroPerguntas>(campo: K, valor: FiltroPerguntas[K]) => void
}

const OPCOES_ENVIO: { valor: EnvioDaPergunta | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'Enviadas ou não' },
  { valor: 'enviada', rotulo: 'Já enviadas' },
  { valor: 'nuncaEnviada', rotulo: 'Nunca enviadas' },
]

const OPCOES_OBRIGATORIA: { valor: '' | 'sim' | 'nao'; rotulo: string }[] = [
  { valor: '', rotulo: 'Obrigatórias ou não' },
  { valor: 'sim', rotulo: 'Só obrigatórias' },
  { valor: 'nao', rotulo: 'Só opcionais' },
]

export function MaisFiltros({ filtro, formularios, onFiltrar }: MaisFiltrosProps) {
  const { idFormulario, envio, obrigatoria, ultimoEnvio, criacao } = filtro
  const ativos = [idFormulario, envio, obrigatoria, ultimoEnvio, criacao].filter((valor) => valor !== undefined).length

  return (
    <FiltroSuspenso rotulo="Mais filtros" resumo={ativos ? `Mais filtros (${ativos})` : undefined}>
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Formulário"
        valor={String(idFormulario ?? '')}
        onChange={(valor) => onFiltrar('idFormulario', valor ? Number(valor) : undefined)}
        opcoes={[
          { valor: '', rotulo: 'Qualquer formulário' },
          ...formularios.map((formulario) => ({ valor: String(formulario.idFormulario), rotulo: formulario.titulo })),
        ]}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Envio aos egressos"
        valor={envio ?? ''}
        onChange={(valor) => onFiltrar('envio', valor || undefined)}
        opcoes={OPCOES_ENVIO}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Resposta obrigatória"
        valor={obrigatoria === undefined ? '' : obrigatoria ? 'sim' : 'nao'}
        onChange={(valor) => onFiltrar('obrigatoria', valor ? valor === 'sim' : undefined)}
        opcoes={OPCOES_OBRIGATORIA}
      />
      <FiltroDeData rotulo="Último envio" intervalo={ultimoEnvio} onChange={(intervalo) => onFiltrar('ultimoEnvio', intervalo)} />
      <FiltroDeData rotulo="Criada em" intervalo={criacao} onChange={(intervalo) => onFiltrar('criacao', intervalo)} />
    </FiltroSuspenso>
  )
}
