import type { CSSProperties, ReactNode } from 'react'
import { FolderOpen } from 'lucide-react'
import estilos from './PaginaDoEgresso.module.css'

interface PaginaDoEgressoProps {
  aba?: string
  cor?: string
  topo?: ReactNode
  children: ReactNode
}

export function PaginaDoEgresso({ aba = 'Formulário', cor = 'var(--color-div-3)', topo, children }: PaginaDoEgressoProps) {
  return (
    <div className={estilos.mesa}>
      <div className="mx-auto max-w-2xl px-2 pt-5 pb-10 sm:px-4 sm:pt-8">
        <header className="flex items-center gap-3 px-1">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-div-2 text-tinta shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]">
            <FolderOpen size={20} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <strong className="block text-[1.05rem] font-semibold tracking-tight text-sobre-estojo">UGB</strong>
            <span className="font-mono text-mini tracking-[0.12em] text-estojo-texto sm:text-mini uppercase">Pesquisa com egressos</span>
          </span>
        </header>

        {topo}

        <div className={estilos.pasta} style={{ '--cor-aba': cor } as CSSProperties}>
          <span className={estilos.divisoriaDeTras} aria-hidden="true" />
          <span className={estilos.abaDeTras} aria-hidden="true" />
          <span className={estilos.aba} aria-hidden="true">
            {aba}
          </span>
          <main className={`${estilos.folha} papel-pontilhado`}>{children}</main>
        </div>
      </div>
    </div>
  )
}
