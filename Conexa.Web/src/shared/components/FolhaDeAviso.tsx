import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface FolhaDeAvisoProps {
  icone: LucideIcon
  titulo: string
  tom?: 'neutro' | 'ok'
  children: ReactNode
}

export function FolhaDeAviso({ icone: Icone, titulo, tom = 'neutro', children }: FolhaDeAvisoProps) {
  return (
    <section className="py-6 text-center sm:py-10">
      <div className="fita ficha-papel entrar mx-auto max-w-md rounded-md border border-borda px-5 pt-8 pb-7 sm:px-6 shadow-cartao">
        <span
          className={`mx-auto grid size-14 place-items-center rounded-full ${tom === 'ok' ? 'bg-ok-fundo text-ok' : 'bg-pasta-100 text-pasta-700'}`}
        >
          <Icone size={28} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-aero-800">{titulo}</h1>
        <div className="mt-2 space-y-2 text-[1.05rem] text-texto-suave sm:text-[0.95rem]">{children}</div>
      </div>
    </section>
  )
}
