import { Check } from 'lucide-react'

export interface OpcaoChip<T> {
  valor: T
  rotulo: string
}

interface SeletorDeChipsProps<T extends string | number> {
  opcoes: OpcaoChip<T>[]
  selecionados: T[]
  onChange: (selecionados: T[]) => void
  invalido?: boolean
}

export function SeletorDeChips<T extends string | number>({ opcoes, selecionados, onChange, invalido }: SeletorDeChipsProps<T>) {
  function alternar(valor: T) {
    onChange(selecionados.includes(valor) ? selecionados.filter((v) => v !== valor) : [...selecionados, valor])
  }

  return (
    <div className="flex flex-wrap gap-2">
      {opcoes.map(({ valor, rotulo }) => {
        const ativo = selecionados.includes(valor)
        return (
          <button
            key={valor}
            type="button"
            aria-pressed={ativo}
            onClick={() => alternar(valor)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              ativo
                ? 'border-aero-800 bg-aero-800 text-sobre-cor'
                : `bg-campo text-texto hover:border-aero-400 ${invalido ? 'border-perigo' : 'border-borda-forte'}`
            }`}
          >
            {ativo && <Check size={14} aria-hidden="true" />}
            {rotulo}
          </button>
        )
      })}
    </div>
  )
}
