import type { ReactNode } from 'react'
import { Info, Lock } from 'lucide-react'

interface AvisoDeEdicaoProps {
  travado?: boolean
  children: ReactNode
}

export function AvisoDeEdicao({ travado, children }: AvisoDeEdicaoProps) {
  const Icone = travado ? Lock : Info
  return (
    <div
      className="post-it flex max-w-3xl gap-3 px-4 py-3.5 text-sm"
    >
      <Icone size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">{children}</div>
    </div>
  )
}
