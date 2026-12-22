import type { AtributosDoCampo } from '@/shared/components/Campo'
import { classeEntrada } from '@/shared/components/estilos'
import { diaDaqui, PRAZO_MAXIMO, PRAZOS_SUGERIDOS } from '../prazo'

interface SeletorDePrazoProps {
  atributos: AtributosDoCampo
  valor: string
  onChange: (prazo: string) => void
}

export function SeletorDePrazo({ atributos, valor, onChange }: SeletorDePrazoProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        {...atributos}
        type="date"
        value={valor}
        min={diaDaqui(1)}
        max={diaDaqui(PRAZO_MAXIMO)}
        onChange={(e) => onChange(e.target.value)}
        className={`${classeEntrada} max-w-48`}
      />
      {PRAZOS_SUGERIDOS.map((dias) => {
        const ativo = valor === diaDaqui(dias)
        return (
          <button
            key={dias}
            type="button"
            aria-pressed={ativo}
            onClick={() => onChange(diaDaqui(dias))}
            className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              ativo ? 'border-aero-700 bg-aero-800 text-sobre-cor' : 'border-borda-forte bg-campo text-aero-800 hover:border-aero-400'
            }`}
          >
            {dias} dias
          </button>
        )
      })}
    </div>
  )
}
