import { useState, type ReactNode } from 'react'
import { Plus, Search, Sparkles, SquarePen } from 'lucide-react'
import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { TipoPerguntaBadge } from '@/features/perguntas/components/TipoPerguntaBadge'
import { TextoRico } from '@/shared/components/TextoRico'
import { pontuarBusca } from '@/shared/utils/similaridade'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { compartilhaEtiqueta, mesmoEnunciado } from '../regras'
import type { EtiquetaOpcao, PerguntaDisponivel } from '../types'

const PONTO_EXATO = 0.9

interface BancoDePerguntasProps {
  perguntas: PerguntaDisponivel[]
  perguntasDoFormulario: PerguntaDisponivel[]
  etiquetas: EtiquetaOpcao[]
  idsEtiquetasDoFormulario: number[]
  carregando: boolean
  erro: boolean
  onTentarDeNovo: () => void
  onAdicionar: (idPergunta: number) => void
  onCriar: (texto: string) => void
}

const classeSelect =
  'min-w-0 cursor-pointer rounded-lg border border-borda-forte bg-campo px-2 py-1.5 text-sm outline-none focus:border-aero-500'

export function BancoDePerguntas({
  perguntas,
  perguntasDoFormulario,
  etiquetas,
  idsEtiquetasDoFormulario,
  carregando,
  erro,
  onTentarDeNovo,
  onAdicionar,
  onCriar,
}: BancoDePerguntasProps) {
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState<TipoPergunta | undefined>()
  const [idEtiqueta, setIdEtiqueta] = useState<number | undefined>()
  const [soDoTema, setSoDoTema] = useState(false)

  const temTema = idsEtiquetasDoFormulario.length > 0
  const filtrarPorTema = soDoTema && temTema
  const termo = busca.trim()

  const visiveis = perguntas
    .map((pergunta) => ({ pergunta, nota: pontuarBusca(termo, pergunta.texto) }))
    .filter(({ nota }) => nota > 0)
    .filter(({ pergunta }) => tipo === undefined || pergunta.tipo === tipo)
    .filter(({ pergunta }) => idEtiqueta === undefined || pergunta.idsEtiquetas.includes(idEtiqueta))
    .filter(({ pergunta }) => !filtrarPorTema || compartilhaEtiqueta(pergunta, idsEtiquetasDoFormulario))
    .sort(
      (a, b) =>
        b.nota - a.nota ||
        Number(compartilhaEtiqueta(b.pergunta, idsEtiquetasDoFormulario)) - Number(compartilhaEtiqueta(a.pergunta, idsEtiquetasDoFormulario)),
    )

  const temExata = visiveis.some(({ nota }) => nota >= PONTO_EXATO)
  const igualNoFormulario = perguntasDoFormulario.findIndex((p) => mesmoEnunciado(p.texto, termo))
  const achadaNoFormulario =
    igualNoFormulario !== -1 ? igualNoFormulario : perguntasDoFormulario.findIndex((p) => pontuarBusca(termo, p.texto) >= PONTO_EXATO)
  const igualEscondida = !temExata && perguntas.some((p) => mesmoEnunciado(p.texto, termo))
  const podeCriar = termo.length >= 3 && !carregando && !erro && !temExata && igualNoFormulario === -1 && !igualEscondida
  const etiquetaPorId = new Map(etiquetas.map((e) => [e.idEtiqueta, e]))

  function limparFiltros() {
    setTipo(undefined)
    setIdEtiqueta(undefined)
    setSoDoTema(false)
  }

  function avisoDaBusca(): ReactNode {
    if (!termo || carregando || temExata) return null
    if (igualEscondida) {
      return (
        <>
          Essa pergunta já existe no banco, mas os filtros acima a escondem.{' '}
          <button type="button" onClick={limparFiltros} className="cursor-pointer font-semibold underline underline-offset-2">
            Limpar filtros
          </button>
        </>
      )
    }
    if (igualNoFormulario !== -1) return `Essa pergunta já está no formulário, na posição ${igualNoFormulario + 1}.`
    if (achadaNoFormulario !== -1) {
      return `Já está no formulário, na posição ${achadaNoFormulario + 1}: “${textoSemFormatacao(perguntasDoFormulario[achadaNoFormulario].texto)}”.`
    }
    if (visiveis.length > 0) return `Nada igual a “${termo}”. Estas são as mais parecidas.`
    return null
  }

  const aviso = avisoDaBusca()

  return (
    <div className="flex min-h-0 flex-col rounded-lg border border-borda-forte bg-papel-2/60">
      <div className="space-y-2 border-b border-borda p-3">
        <label className="flex items-center gap-2 rounded-lg border border-borda-forte bg-campo px-2.5 py-1.5 focus-within:border-aero-500">
          <Search size={15} className="text-texto-suave" aria-hidden="true" />
          <span className="sr-only">Buscar no banco de perguntas</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              if (visiveis.length > 0 && temExata) onAdicionar(visiveis[0].pergunta.idPergunta)
              else if (podeCriar) onCriar(termo)
            }}
            placeholder="Buscar ou escrever uma pergunta nova"
            className="w-full bg-transparent text-sm outline-none placeholder:text-texto-suave"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="sr-only" htmlFor="banco-tipo">
            Tipo de resposta
          </label>
          <select
            id="banco-tipo"
            value={tipo ?? ''}
            onChange={(e) => setTipo(e.target.value ? (Number(e.target.value) as TipoPergunta) : undefined)}
            className={classeSelect}
          >
            <option value="">Todos os tipos</option>
            {Object.values(TipoPergunta).map((t) => (
              <option key={t} value={t}>
                {rotuloTipoPergunta[t]}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="banco-etiqueta">
            Etiqueta
          </label>
          <select
            id="banco-etiqueta"
            value={idEtiqueta ?? ''}
            onChange={(e) => setIdEtiqueta(e.target.value ? Number(e.target.value) : undefined)}
            className={classeSelect}
          >
            <option value="">Todas as etiquetas</option>
            {etiquetas.map((e) => (
              <option key={e.idEtiqueta} value={e.idEtiqueta}>
                {e.titulo}
              </option>
            ))}
          </select>
        </div>
        <label className={`flex items-center gap-2 text-xs ${temTema ? 'cursor-pointer text-aero-800' : 'text-texto-suave'}`}>
          <input
            type="checkbox"
            checked={filtrarPorTema}
            disabled={!temTema}
            onChange={(e) => setSoDoTema(e.target.checked)}
            className="size-3.5 cursor-pointer accent-aero-700 disabled:cursor-default"
          />
          {temTema ? 'Só perguntas com as etiquetas do formulário' : 'Escolha etiquetas do formulário para ver sugestões'}
        </label>
      </div>

      {aviso && <p className="border-b border-borda bg-pasta-50 px-3 py-1.5 text-xs text-pasta-700">{aviso}</p>}

      {erro && (
        <p role="alert" className="border-b border-borda bg-perigo-fundo px-3 py-2 text-xs text-perigo">
          Não foi possível carregar o banco de perguntas.{' '}
          <button type="button" onClick={onTentarDeNovo} className="cursor-pointer font-semibold underline underline-offset-2">
            Tentar de novo
          </button>
        </p>
      )}

      <ul className="max-h-[26rem] min-h-40 flex-1 divide-y divide-borda overflow-y-auto" aria-label="Perguntas do banco">
        {carregando &&
          Array.from({ length: 4 }, (_, i) => (
            <li key={i} className="p-3">
              <div className="h-4 w-3/4 animate-pulse rounded bg-papel-3" />
            </li>
          ))}

        {!carregando && !erro && visiveis.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-texto-suave">
            {perguntas.length === 0 ? 'Todas as perguntas do banco já estão no formulário.' : aviso ? 'Nenhuma outra pergunta encontrada.' : 'Nenhuma pergunta encontrada.'}
          </li>
        )}

        {visiveis.map(({ pergunta }) => {
          const sugerida = compartilhaEtiqueta(pergunta, idsEtiquetasDoFormulario)
          return (
            <li key={pergunta.idPergunta} className="flex items-start gap-3 p-3 transition-colors hover:bg-campo/70">
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug text-texto">
                  <TextoRico texto={pergunta.texto} />
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <TipoPerguntaBadge tipo={pergunta.tipo} />
                  {sugerida && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-pasta-100 px-1.5 py-0.5 text-mini font-medium text-pasta-700">
                      <Sparkles size={11} aria-hidden="true" />
                      Sugerida
                    </span>
                  )}
                  {pergunta.idsEtiquetas.map((id) => {
                    const etiqueta = etiquetaPorId.get(id)
                    if (!etiqueta) return null
                    return (
                      <span
                        key={id}
                        title={etiqueta.titulo}
                        className="size-2.5 rounded-full ring-1 ring-black/10"
                        style={{ background: `var(--color-div-${etiqueta.cor})` }}
                      >
                        <span className="sr-only">{etiqueta.titulo}</span>
                      </span>
                    )
                  })}
                  <span className="text-mini text-texto-suave">
                    {pergunta.usosEmFormularios === 0
                      ? 'nunca usada'
                      : `em ${pergunta.usosEmFormularios} ${pergunta.usosEmFormularios === 1 ? 'formulário' : 'formulários'}`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAdicionar(pergunta.idPergunta)}
                aria-label={`Adicionar ao formulário: ${textoSemFormatacao(pergunta.texto)}`}
                title="Adicionar ao formulário"
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg border border-borda-forte bg-campo text-aero-700 transition-colors hover:border-aero-500 hover:bg-aero-50"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>

      {podeCriar && (
        <button
          type="button"
          onClick={() => onCriar(termo)}
          className="flex cursor-pointer items-center gap-3 rounded-b-lg border-t border-dashed border-aero-300 bg-aero-50 px-3 py-3 text-left transition-colors hover:bg-aero-100"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-aero-800 text-sobre-cor">
            <SquarePen size={15} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-aero-800">Criar pergunta nova</span>
            <span className="block truncate text-xs text-texto-suave">“{termo}” · já entra neste formulário</span>
          </span>
        </button>
      )}
    </div>
  )
}
