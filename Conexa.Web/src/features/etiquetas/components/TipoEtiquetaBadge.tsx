import { Layers, Target } from 'lucide-react'
import { rotuloTipoEtiqueta, TipoEtiqueta } from '@/domain'

export function TipoEtiquetaBadge({ tipo }: { tipo: TipoEtiqueta }) {
  const Icone = tipo === TipoEtiqueta.Generica ? Layers : Target

  return (
    <span className="inline-flex items-center gap-1.5 align-top text-sm text-texto">
      <Icone size={15} className="text-texto-suave" aria-hidden="true" />
      {rotuloTipoEtiqueta[tipo]}
    </span>
  )
}
