import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface DialogoProps {
  aberto: boolean
  titulo: string
  descricao?: string
  onFechar: () => void
  estreito?: boolean
  children: ReactNode
}

export function Dialogo({ aberto, titulo, descricao, onFechar, estreito, children }: DialogoProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const [fechamentos, setFechamentos] = useState(0)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) dialogo.showModal()
    if (!aberto && dialogo.open) dialogo.close()
  }, [aberto, fechamentos])

  return (
    <dialog
      ref={ref}
      onCancel={(evento) => {
        if (evento.target !== evento.currentTarget || !evento.cancelable) return
        evento.preventDefault()
        onFechar()
      }}
      onClose={(evento) => {
        if (evento.target !== evento.currentTarget || !aberto || evento.currentTarget.open) return
        onFechar()
        setFechamentos((total) => total + 1)
      }}
      aria-labelledby={idTitulo}
      className={`m-auto max-h-[92vh] ${estreito ? 'w-[min(28rem,92vw)]' : 'w-[min(76rem,95vw)]'} overflow-hidden rounded-xl border border-borda bg-papel p-0 text-texto shadow-papel backdrop:bg-tinta/60 backdrop:backdrop-blur-[2px]`}
    >
      {aberto && (
        <div className="flex max-h-[92vh] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-borda bg-papel-2 px-6 py-4">
            <div>
              <h2 id={idTitulo} className="text-lg font-semibold text-aero-800">
                {titulo}
              </h2>
              {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
            </div>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              title="Fechar"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-texto-suave transition-colors hover:bg-papel-3 hover:text-aero-800"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  )
}
