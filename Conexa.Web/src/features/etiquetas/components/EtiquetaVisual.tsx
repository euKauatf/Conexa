import type { CSSProperties } from 'react'
import type { CorEtiqueta } from '@/domain'

interface EtiquetaVisualProps {
  titulo: string
  cor: CorEtiqueta
  subtitulo?: string
  grande?: boolean
}

export function EtiquetaVisual({ titulo, cor, subtitulo, grande }: EtiquetaVisualProps) {
  return (
    <span
      style={{ '--cor-etiqueta': grande ? `var(--color-div-${cor})` : `color-mix(in oklab, var(--color-div-${cor}) 55%, var(--color-ficha))` } as CSSProperties}
      className={`relative inline-flex max-w-full items-center rounded-r-md bg-(--cor-etiqueta) text-tinta [background-image:var(--textura-papel)] [clip-path:polygon(1rem_0,100%_0,100%_100%,1rem_100%,0_50%)] ${
        grande ? 'min-h-16 py-3 pr-6 pl-9' : 'py-1 pr-3 pl-6 text-xs'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-papel shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] ${
          grande ? 'left-4 size-3' : 'left-2.5 size-1.5'
        }`}
      />
      <span className="min-w-0">
        <span className={`block truncate font-semibold ${grande ? 'text-lg leading-tight' : ''}`}>{titulo}</span>
        {subtitulo && (
          <span className="mt-0.5 block truncate text-xs">{subtitulo}</span>
        )}
      </span>
    </span>
  )
}
