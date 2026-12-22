import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Pencil, Trash2 } from 'lucide-react'

interface AcoesDaLinhaProps {
  nome: string
  editarEm?: string
  onExcluir: () => void
  children?: ReactNode
}

export const classeBotaoDaLinha =
  'grid size-8 cursor-pointer place-items-center rounded-md text-texto-suave transition-colors hover:bg-campo hover:text-aero-800 focus-visible:bg-campo disabled:cursor-wait disabled:opacity-50'

export function AcoesDaLinha({ nome, editarEm, onExcluir, children }: AcoesDaLinhaProps) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      {editarEm && (
        <Link to={editarEm} aria-label={`Editar ${nome}`} title="Editar" className={classeBotaoDaLinha}>
          <Pencil size={15} aria-hidden="true" />
        </Link>
      )}
      {children}
      <button type="button" onClick={onExcluir} aria-label={`Excluir ${nome}`} title="Excluir" className={`${classeBotaoDaLinha} hover:!bg-perigo-fundo hover:!text-perigo`}>
        <Trash2 size={15} aria-hidden="true" />
      </button>
    </div>
  )
}
