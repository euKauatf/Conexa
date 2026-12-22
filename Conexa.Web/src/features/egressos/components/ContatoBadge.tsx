import { CircleCheck, Clock, Minus } from 'lucide-react'
import { rotuloContato } from '../contato'
import type { StatusContato } from '../types'

const ESTILO: Record<StatusContato, { classe: string; Icone: typeof Clock }> = {
  semContato: { classe: 'text-texto-suave', Icone: Minus },
  aguardando: { classe: 'text-alerta', Icone: Clock },
  respondeu: { classe: 'text-ok', Icone: CircleCheck },
}

export function ContatoBadge({ contato }: { contato: StatusContato }) {
  const { classe, Icone } = ESTILO[contato]

  return (
    <span className={`inline-flex items-center gap-1.5 align-middle text-xs font-medium whitespace-nowrap ${classe}`}>
      <Icone size={14} aria-hidden="true" />
      {rotuloContato[contato]}
    </span>
  )
}
