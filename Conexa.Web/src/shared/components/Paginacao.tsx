import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginaResultado } from '@/shared/types/paginacao'

interface PaginacaoProps {
  resultado: PaginaResultado<unknown>
  onMudar: (pagina: number) => void
}

export function Paginacao({ resultado, onMudar }: PaginacaoProps) {
  const { pagina, tamanho, total, totalPaginas, itens } = resultado
  const primeiro = (pagina - 1) * tamanho + 1
  const ultimo = primeiro + itens.length - 1

  return (
    <div className="flex items-center justify-between border-t border-borda px-4 py-2.5 text-xs text-texto-suave">
      <span>
        Mostrando <strong className="text-texto">{primeiro}–{ultimo}</strong> de <strong className="text-texto">{total}</strong>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={pagina <= 1}
          onClick={() => onMudar(pagina - 1)}
          aria-label="Página anterior"
          className="grid size-8 cursor-pointer place-items-center rounded-md border border-borda-forte bg-campo hover:bg-aero-50 disabled:cursor-default disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="tabular-nums">
          {pagina} / {totalPaginas}
        </span>
        <button
          type="button"
          disabled={pagina >= totalPaginas}
          onClick={() => onMudar(pagina + 1)}
          aria-label="Próxima página"
          className="grid size-8 cursor-pointer place-items-center rounded-md border border-borda-forte bg-campo hover:bg-aero-50 disabled:cursor-default disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
