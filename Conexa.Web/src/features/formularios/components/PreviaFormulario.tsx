import { PreviaPergunta } from '@/features/perguntas/components/PreviaPergunta'
import { TextoRico } from '@/shared/components/TextoRico'
import type { PerguntaDisponivel } from '../types'

const ESCALA_PADRAO = { minimo: 1, maximo: 5, rotuloMinimo: '', rotuloMaximo: '' }

interface PreviaFormularioProps {
  titulo: string
  descricao: string
  perguntas: PerguntaDisponivel[]
}

export function PreviaFormulario({ titulo, descricao, perguntas }: PreviaFormularioProps) {
  return (
    <div>
      <p className="text-lg leading-tight font-semibold text-aero-800">
        {titulo.trim() || <span className="font-normal text-texto-suave italic">Título do formulário</span>}
      </p>
      {descricao.trim() && (
        <p className="mt-1.5 text-sm leading-relaxed text-texto-suave">
          <TextoRico texto={descricao.trim()} />
        </p>
      )}

      {perguntas.length === 0 ? (
        <p className="mt-5 rounded-md border border-dashed border-borda-forte px-3 py-6 text-center text-xs text-texto-suave">
          As perguntas aparecem aqui
        </p>
      ) : (
        <ol className="mt-5 space-y-5">
          {perguntas.map((pergunta, indice) => (
            <li key={pergunta.idPergunta} className="flex gap-2.5 border-t border-dashed border-borda-forte pt-4 first:border-0 first:pt-0">
              <span className="text-sm leading-6 text-texto-suave tabular-nums">{indice + 1}.</span>
              <div className="min-w-0 flex-1">
                <PreviaPergunta
                  texto={pergunta.texto}
                  tipo={pergunta.tipo}
                  obrigatoria={pergunta.obrigatoria}
                  opcoes={pergunta.opcoes}
                  escala={pergunta.escala ?? ESCALA_PADRAO}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
