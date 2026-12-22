import { Archive, FilePen, Send } from 'lucide-react'
import { rotuloStatusFormulario, StatusFormulario } from '@/domain'

const ESTILO: Record<StatusFormulario, { classe: string; Icone: typeof Send }> = {
  [StatusFormulario.Rascunho]: { classe: 'bg-alerta-fundo text-alerta', Icone: FilePen },
  [StatusFormulario.Publicado]: { classe: 'bg-ok-fundo text-ok', Icone: Send },
  [StatusFormulario.Arquivado]: { classe: 'bg-neutro-fundo text-neutro', Icone: Archive },
}

export function StatusFormularioBadge({ status }: { status: StatusFormulario }) {
  const { classe, Icone } = ESTILO[status]

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classe}`}>
      <Icone size={12} aria-hidden="true" />
      {rotuloStatusFormulario[status]}
    </span>
  )
}
