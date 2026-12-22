import { FiltroDeData, FiltroDeEscolha, FiltroSuspenso } from '@/shared/components/BarraDeFiltros'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type { FaixaPerguntas, FiltroFormularios, PerguntaDisponivel } from '../types'

interface MaisFiltrosProps {
  filtro: FiltroFormularios
  perguntas: PerguntaDisponivel[]
  onFiltrar: <K extends keyof FiltroFormularios>(campo: K, valor: FiltroFormularios[K]) => void
}

const OPCOES_TAMANHO: { valor: FaixaPerguntas | ''; rotulo: string }[] = [
  { valor: '', rotulo: 'Qualquer quantidade' },
  { valor: 'nenhuma', rotulo: 'Sem perguntas' },
  { valor: 'ate5', rotulo: '1 a 5 perguntas' },
  { valor: 'de6a15', rotulo: '6 a 15 perguntas' },
  { valor: 'mais15', rotulo: 'Mais de 15 perguntas' },
]

export function MaisFiltros({ filtro, perguntas, onFiltrar }: MaisFiltrosProps) {
  const { idPergunta, tamanho, ultimoDisparo, criacao } = filtro
  const ativos = [idPergunta, tamanho, ultimoDisparo, criacao].filter((valor) => valor !== undefined).length

  return (
    <FiltroSuspenso rotulo="Mais filtros" resumo={ativos ? `Mais filtros (${ativos})` : undefined}>
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Contém a pergunta"
        valor={String(idPergunta ?? '')}
        onChange={(valor) => onFiltrar('idPergunta', valor ? Number(valor) : undefined)}
        opcoes={[
          { valor: '', rotulo: 'Qualquer pergunta' },
          ...perguntas.map((p) => ({
            valor: String(p.idPergunta),
            rotulo: `${textoSemFormatacao(p.texto)}${p.ativa ? '' : ' (desativada)'}`,
          })),
        ]}
      />
      <FiltroDeEscolha
        rotuloVisivel
        rotulo="Quantidade de perguntas"
        valor={tamanho ?? ''}
        onChange={(valor) => onFiltrar('tamanho', valor || undefined)}
        opcoes={OPCOES_TAMANHO}
      />
      <FiltroDeData rotulo="Último disparo" intervalo={ultimoDisparo} onChange={(intervalo) => onFiltrar('ultimoDisparo', intervalo)} />
      <FiltroDeData rotulo="Criado em" intervalo={criacao} onChange={(intervalo) => onFiltrar('criacao', intervalo)} />
    </FiltroSuspenso>
  )
}
