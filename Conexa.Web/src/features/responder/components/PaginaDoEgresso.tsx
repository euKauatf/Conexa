import type { CSSProperties, ReactNode } from 'react'
import { LogoConexa } from '@/shared/components/LogoConexa'
import estilos from './PaginaDoEgresso.module.css'

interface PaginaDoEgressoProps {
  aba?: string
  cor?: string
  topo?: ReactNode
  children: ReactNode
}

export function PaginaDoEgresso({ aba = 'Formulário', cor = 'var(--color-divisoria)', topo, children }: PaginaDoEgressoProps) {
  return (
    <div className={estilos.mesa}>
      <div className="mx-auto max-w-2xl px-2 pt-5 pb-10 sm:px-4 sm:pt-8">
        <header className="flex items-center gap-3 px-1">
          <LogoConexa />
          <span className="leading-tight">
            <strong className="block text-[1.05rem] font-semibold tracking-tight text-sobre-estojo">UGB</strong>
            <span className="text-xs text-estojo-texto">Pesquisa com egressos</span>
          </span>
        </header>

        {topo}

        <div className={estilos.pasta} style={{ '--cor-aba': cor } as CSSProperties}>
          <span className={estilos.divisoriaDeTras} aria-hidden="true" />
          <span className={estilos.aba} aria-hidden="true">
            {aba}
          </span>
          <main className={estilos.folha}>{children}</main>
        </div>
      </div>
    </div>
  )
}
