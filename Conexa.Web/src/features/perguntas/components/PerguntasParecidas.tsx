import { TriangleAlert } from 'lucide-react'
import type { PerguntaResumo } from '@/domain'
import { TextoRico } from '@/shared/components/TextoRico'
import { similaridade } from '@/shared/utils/similaridade'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { TipoPerguntaBadge } from './TipoPerguntaBadge'

const MINIMO_PARECIDA = 0.5
const MINIMO_QUASE_IGUAL = 0.8

interface PerguntasParecidasProps {
  texto: string
  perguntas: PerguntaResumo[]
  onUsar?: (idPergunta: number) => void
}

export function PerguntasParecidas({ texto, perguntas, onUsar }: PerguntasParecidasProps) {
  if (textoSemFormatacao(texto).trim().length < 8) return null

  const parecidas = perguntas
    .map((pergunta) => ({ pergunta, nota: similaridade(texto, pergunta.texto) }))
    .filter(({ nota }) => nota >= MINIMO_PARECIDA)
    .sort((a, b) => b.nota - a.nota)
    .slice(0, 3)

  if (parecidas.length === 0) return null

  return (
    <div role="status" className="rounded-lg border border-pasta-300 bg-pasta-50 p-3">
      <p className="flex items-center gap-2 text-sm font-medium text-pasta-700">
        <TriangleAlert size={15} aria-hidden="true" />
        {parecidas.length === 1 ? 'Já existe uma pergunta parecida no banco' : 'Já existem perguntas parecidas no banco'}
      </p>
      <p className="mt-0.5 mb-2.5 text-xs text-texto-suave">Confira antes de criar, para não ter duas perguntas que querem dizer a mesma coisa.</p>
      <ul className="space-y-1.5">
        {parecidas.map(({ pergunta, nota }) => (
          <li key={pergunta.idPergunta} className="flex items-center gap-3 rounded-md border border-borda bg-campo px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug text-texto">
                <TextoRico texto={pergunta.texto} />
              </p>
              <div className="mt-1 flex items-center gap-2">
                <TipoPerguntaBadge tipo={pergunta.tipo} />
                <span className={`text-mini font-medium ${nota >= MINIMO_QUASE_IGUAL ? 'text-perigo' : 'text-texto-suave'}`}>
                  {nota >= MINIMO_QUASE_IGUAL ? 'Quase igual' : 'Parecida'}
                </span>
              </div>
            </div>
            {onUsar && (
              <button
                type="button"
                onClick={() => onUsar(pergunta.idPergunta)}
                className="shrink-0 cursor-pointer rounded-md border border-borda-forte bg-campo px-2.5 py-1.5 text-xs font-semibold text-aero-800 transition-colors hover:border-aero-400 hover:bg-aero-50"
              >
                Usar esta
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
