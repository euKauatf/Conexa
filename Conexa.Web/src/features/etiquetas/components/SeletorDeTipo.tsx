import { Layers, Target } from 'lucide-react'
import { TipoEtiqueta } from '@/domain'
import type { AtributosDoCampo } from '@/shared/components/Campo'

const OPCOES = [
  {
    valor: TipoEtiqueta.Generica,
    titulo: 'Genérica',
    descricao: 'Serve para qualquer curso, formulário ou campanha.',
    Icone: Layers,
  },
  {
    valor: TipoEtiqueta.Especifica,
    titulo: 'Específica',
    descricao: 'Feita para um público ou uso pontual.',
    Icone: Target,
  },
]

interface SeletorDeTipoProps {
  valor?: TipoEtiqueta
  onChange: (tipo: TipoEtiqueta) => void
  atributos: AtributosDoCampo
}

export function SeletorDeTipo({ valor, onChange, atributos }: SeletorDeTipoProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {OPCOES.map(({ valor: opcao, titulo, descricao, Icone }) => {
        const ativo = valor === opcao
        return (
          <label
            key={opcao}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border bg-campo p-3.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-aero-300 ${
              ativo ? 'border-aero-700 bg-aero-50' : atributos['aria-invalid'] ? 'border-perigo' : 'border-borda-forte hover:border-aero-400'
            }`}
          >
            <input
              type="radio"
              name="tipo-etiqueta"
              className="sr-only"
              checked={ativo}
              onChange={() => onChange(opcao)}
              aria-describedby={atributos['aria-describedby']}
            />
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-md ${ativo ? 'bg-aero-800 text-sobre-cor' : 'bg-papel-2 text-aero-700'}`}
            >
              <Icone size={18} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-aero-800">{titulo}</span>
              <span className="mt-0.5 block text-xs text-texto-suave">{descricao}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}
