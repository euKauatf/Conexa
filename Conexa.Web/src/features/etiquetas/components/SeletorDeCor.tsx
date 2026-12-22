import type { CSSProperties } from 'react'
import { Check } from 'lucide-react'
import { CORES_ETIQUETA, type CorEtiqueta } from '@/domain'

const NOMES: Record<CorEtiqueta, string> = {
  1: 'Coral',
  2: 'Laranja',
  3: 'Amarelo',
  4: 'Verde',
  5: 'Menta',
  6: 'Azul',
  7: 'Lavanda',
  8: 'Rosa',
}

interface SeletorDeCorProps {
  valor: CorEtiqueta
  onChange: (cor: CorEtiqueta) => void
}

export function SeletorDeCor({ valor, onChange }: SeletorDeCorProps) {
  return (
    <div role="radiogroup" aria-label="Cor da etiqueta" className="flex flex-wrap gap-2">
      {CORES_ETIQUETA.map((cor) => {
        const ativa = cor === valor
        return (
          <button
            key={cor}
            type="button"
            role="radio"
            aria-checked={ativa}
            aria-label={NOMES[cor]}
            title={NOMES[cor]}
            onClick={() => onChange(cor)}
            style={{ '--cor': `var(--color-div-${cor})` } as CSSProperties}
            className={`grid size-8 cursor-pointer place-items-center rounded-full bg-(--cor) text-tinta transition-transform hover:scale-110 ${
              ativa ? 'ring-2 ring-aero-800 ring-offset-2 ring-offset-papel' : ''
            }`}
          >
            {ativa && <Check size={16} strokeWidth={3} aria-hidden="true" />}
          </button>
        )
      })}
    </div>
  )
}
