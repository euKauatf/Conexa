import { TipoPergunta } from '@/domain'
import { TextoRico } from '@/shared/components/TextoRico'
import type { EscalaNota } from '../types'

interface PreviaPerguntaProps {
  texto: string
  tipo?: TipoPergunta
  obrigatoria: boolean
  opcoes: string[]
  escala: EscalaNota
}

function Resposta({ tipo, opcoes, escala }: Pick<PreviaPerguntaProps, 'tipo' | 'opcoes' | 'escala'>) {
  if (tipo === undefined) {
    return <p className="rounded-md border border-dashed border-borda-forte px-3 py-4 text-center text-xs text-texto-suave">Escolha o tipo de resposta</p>
  }

  if (tipo === TipoPergunta.EscolhaUnica || tipo === TipoPergunta.MultiplaEscolha) {
    const multipla = tipo === TipoPergunta.MultiplaEscolha
    return (
      <ul className="space-y-2">
        {opcoes.map((opcao, i) => (
          <li key={i} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className={`size-4 shrink-0 border-2 border-aero-400 bg-campo ${multipla ? 'rounded-[4px]' : 'rounded-full'}`} />
            <span className={opcao.trim() ? 'text-texto' : 'text-texto-suave italic'}>{opcao.trim() || `Opção ${i + 1}`}</span>
          </li>
        ))}
      </ul>
    )
  }

  if (tipo === TipoPergunta.Nota) {
    const notas = escala.maximo > escala.minimo ? Array.from({ length: escala.maximo - escala.minimo + 1 }, (_, i) => escala.minimo + i) : []
    return (
      <div>
        <div className="flex flex-wrap gap-1">
          {notas.map((nota) => (
            <span
              key={nota}
              className="grid size-7 place-items-center rounded-md border border-borda-forte bg-campo font-mono text-xs text-aero-800"
            >
              {nota}
            </span>
          ))}
        </div>
        {(escala.rotuloMinimo.trim() || escala.rotuloMaximo.trim()) && (
          <div className="mt-1.5 flex justify-between gap-3 text-mini text-texto-suave">
            <span>{escala.rotuloMinimo.trim()}</span>
            <span className="text-right">{escala.rotuloMaximo.trim()}</span>
          </div>
        )}
      </div>
    )
  }

  if (tipo === TipoPergunta.SimNao) {
    return (
      <div className="flex gap-2">
        {['Sim', 'Não'].map((r) => (
          <span key={r} className="rounded-full border border-borda-forte bg-campo px-4 py-1 text-sm text-aero-800">
            {r}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="h-16 rounded-md border border-borda-forte bg-campo px-3 py-2 text-xs text-texto-suave">
      Resposta do egresso…
    </div>
  )
}

export function PreviaPergunta({ texto, tipo, obrigatoria, opcoes, escala }: PreviaPerguntaProps) {
  return (
    <div>
      <p className="text-[0.95rem] leading-snug text-texto">
        {texto.trim() ? <TextoRico texto={texto.trim()} /> : <span className="text-texto-suave italic">O enunciado aparece aqui</span>}
        {obrigatoria && (
          <span className="ml-1 text-perigo" aria-label="obrigatória">
            *
          </span>
        )}
      </p>
      <div className="mt-3.5">
        <Resposta tipo={tipo} opcoes={opcoes} escala={escala} />
      </div>
    </div>
  )
}
