import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Plus, X } from 'lucide-react'
import { classeBotaoPrincipal } from './estilos'

interface CabecalhoDaPaginaProps {
  titulo: string
  rotulo?: string
  descricao?: ReactNode
  contagem?: string
  onLimparFiltros?: () => void
  acao?: { rotulo: string; para?: string }
}

export function CabecalhoDaPagina({ titulo, rotulo, descricao, contagem, onLimparFiltros, acao }: CabecalhoDaPaginaProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <div className="flex min-h-8 flex-wrap items-center gap-x-3">
          <h1 className="text-[1.65rem] leading-tight font-semibold tracking-tight text-balance text-aero-800">{titulo}</h1>
          {rotulo && <span className="rotulo">{rotulo}</span>}
          {contagem && (
            <p role="status" className="rotulo">
              {contagem}
            </p>
          )}
          {onLimparFiltros && (
            <button
              type="button"
              onClick={onLimparFiltros}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-aero-600 transition-colors hover:bg-aero-50 hover:text-aero-800"
            >
              <X size={15} aria-hidden="true" />
              Limpar filtros
            </button>
          )}
        </div>
        {descricao && <div className="mt-1 max-w-2xl text-sm text-texto-suave">{descricao}</div>}
      </div>

      {acao?.para && (
        <Link to={acao.para} className={classeBotaoPrincipal}>
          <Plus size={16} aria-hidden="true" />
          {acao.rotulo}
        </Link>
      )}
      {acao && !acao.para && (
        <button type="button" className={classeBotaoPrincipal}>
          <Plus size={16} aria-hidden="true" />
          {acao.rotulo}
        </button>
      )}
    </header>
  )
}
