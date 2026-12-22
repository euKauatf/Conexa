import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { classeEntrada } from '@/shared/components/estilos'
import { LIMITE_OPCAO, LIMITE_OPCOES } from '../validacao'

interface EditorDeOpcoesProps {
  opcoes: string[]
  onChange: (opcoes: string[]) => void
  multipla: boolean
  invalido?: boolean
}

const classeBotao =
  'grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-texto-suave transition-colors hover:bg-campo hover:text-aero-800 disabled:cursor-default disabled:opacity-30'

export function EditorDeOpcoes({ opcoes, onChange, multipla, invalido }: EditorDeOpcoesProps) {
  function trocar(indice: number, texto: string) {
    onChange(opcoes.map((o, i) => (i === indice ? texto : o)))
  }

  function mover(indice: number, direcao: -1 | 1) {
    const novas = [...opcoes]
    const destino = indice + direcao
    ;[novas[indice], novas[destino]] = [novas[destino], novas[indice]]
    onChange(novas)
  }

  function remover(indice: number) {
    onChange(opcoes.filter((_, i) => i !== indice))
  }

  function adicionar() {
    if (opcoes.length >= LIMITE_OPCOES) return
    onChange([...opcoes, ''])
    requestAnimationFrame(() => document.getElementById(`opcao-${opcoes.length}`)?.focus())
  }

  return (
    <div className="space-y-2">
      <ol className="space-y-2">
        {opcoes.map((opcao, i) => (
          <li key={i} className="flex items-center gap-2 rounded-lg bg-papel-2/70 p-1.5 pl-3">
            <span
              aria-hidden="true"
              className={`size-4 shrink-0 border-2 border-aero-400 ${multipla ? 'rounded-[4px]' : 'rounded-full'}`}
            />
            <label htmlFor={`opcao-${i}`} className="sr-only">
              Opção {i + 1}
            </label>
            <input
              id={`opcao-${i}`}
              type="text"
              value={opcao}
              maxLength={LIMITE_OPCAO}
              onChange={(e) => trocar(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (i === opcoes.length - 1) adicionar()
                  else document.getElementById(`opcao-${i + 1}`)?.focus()
                }
              }}
              placeholder={`Opção ${i + 1}`}
              aria-invalid={invalido && !opcao.trim() ? true : undefined}
              className={classeEntrada}
            />
            <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir opção ${i + 1}`} className={classeBotao}>
              <ArrowUp size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => mover(i, 1)}
              disabled={i === opcoes.length - 1}
              aria-label={`Descer opção ${i + 1}`}
              className={classeBotao}
            >
              <ArrowDown size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => remover(i)}
              disabled={opcoes.length <= 2}
              aria-label={`Remover opção ${i + 1}`}
              className={`${classeBotao} hover:text-perigo`}
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={adicionar}
        disabled={opcoes.length >= LIMITE_OPCOES}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-aero-300 px-3 py-2 text-sm font-medium text-aero-700 transition-colors hover:border-aero-500 hover:bg-aero-50 disabled:cursor-default disabled:opacity-40"
      >
        <Plus size={15} aria-hidden="true" />
        Adicionar opção
      </button>
    </div>
  )
}
