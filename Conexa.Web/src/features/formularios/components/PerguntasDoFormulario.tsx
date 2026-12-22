import { ArrowDown, ArrowUp, EyeOff, X } from 'lucide-react'
import { TipoPerguntaBadge } from '@/features/perguntas/components/TipoPerguntaBadge'
import { TextoRico } from '@/shared/components/TextoRico'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import type { PerguntaDisponivel } from '../types'

interface PerguntasDoFormularioProps {
  perguntas: PerguntaDisponivel[]
  pendentes: number
  invalido: boolean
  onMover: (indice: number, destino: number) => void
  onRemover: (idPergunta: number) => void
  travado?: boolean
}

const classeBotao =
  'grid size-7 cursor-pointer place-items-center rounded-md text-texto-suave transition-colors hover:bg-papel-3 hover:text-aero-800 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent'

export function PerguntasDoFormulario({ perguntas, pendentes, invalido, onMover, onRemover, travado = false }: PerguntasDoFormularioProps) {
  if (perguntas.length === 0 && pendentes === 0) {
    return (
      <div
        className={`grid min-h-40 place-items-center rounded-lg border-2 border-dashed px-6 py-10 text-center text-sm ${
          invalido ? 'border-perigo/60 bg-perigo-fundo/40 text-perigo' : 'border-borda-forte text-texto-suave'
        }`}
      >
        <p>
          Nenhuma pergunta ainda.
          <br />
          Use o <strong className="font-semibold">+</strong> no banco de perguntas para adicionar.
        </p>
      </div>
    )
  }

  return (
    <ol className="space-y-2" aria-label="Perguntas do formulário, em ordem">
      {perguntas.map((pergunta, indice) => {
        const resumo = textoSemFormatacao(pergunta.texto)
        return (
          <li
            key={pergunta.idPergunta}
            className="entrar-linha flex items-start gap-3 rounded-lg border border-borda bg-campo px-3 py-2.5 shadow-cartao"
          >
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-aero-800 text-xs font-semibold text-sobre-cor">
              {indice + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug text-texto">
                <TextoRico texto={pergunta.texto} />
                {pergunta.obrigatoria && (
                  <span className="ml-1 text-perigo" aria-label="obrigatória">
                    *
                  </span>
                )}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <TipoPerguntaBadge tipo={pergunta.tipo} />
                {!pergunta.ativa && (
                  <span
                    title="Ela saiu do banco de perguntas, mas continua neste formulário."
                    className="inline-flex items-center gap-1 rounded-md bg-neutro-fundo px-1.5 py-0.5 text-xs font-medium text-neutro"
                  >
                    <EyeOff size={12} aria-hidden="true" />
                    Desativada
                  </span>
                )}
              </div>
            </div>
            {!travado && (
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onMover(indice, indice - 1)}
                  disabled={indice === 0}
                  aria-label={`Subir: ${resumo}`}
                  title="Subir"
                  className={classeBotao}
                >
                  <ArrowUp size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onMover(indice, indice + 1)}
                  disabled={indice === perguntas.length - 1}
                  aria-label={`Descer: ${resumo}`}
                  title="Descer"
                  className={classeBotao}
                >
                  <ArrowDown size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemover(pergunta.idPergunta)}
                  aria-label={`Tirar do formulário: ${resumo}`}
                  title="Tirar do formulário"
                  className={`${classeBotao} hover:!bg-perigo-fundo hover:!text-perigo`}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </li>
        )
      })}
      {Array.from({ length: pendentes }, (_, i) => (
        <li key={`pendente-${i}`} aria-hidden="true" className="rounded-lg border border-borda bg-campo px-3 py-4 shadow-cartao">
          <div className="h-4 w-3/4 animate-pulse rounded bg-papel-3" />
        </li>
      ))}
    </ol>
  )
}
