import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface PainelLateralProps {
  aberto: boolean
  rotulo: string
  onFechar: () => void
  cabecalho: ReactNode
  children: ReactNode
}

export function PainelLateral({ aberto, rotulo, onFechar, cabecalho, children }: PainelLateralProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const painel = ref.current
    if (!painel) return
    if (aberto && !painel.open) painel.showModal()
    if (!aberto && painel.open) painel.close()
  }, [aberto])

  return (
    <dialog
      ref={ref}
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar()
      }}
      aria-label={rotulo}
      className="painel-lateral fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(30rem,100vw)] max-w-none overflow-hidden border-l border-borda bg-papel p-0 text-texto shadow-papel backdrop:bg-tinta/50"
    >
      {aberto && (
        <div className="flex h-full flex-col">
          <header className="flex items-start gap-3 border-b border-borda bg-papel-2 px-5 py-4">
            <div className="min-w-0 flex-1">{cabecalho}</div>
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
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        </div>
      )}
    </dialog>
  )
}
