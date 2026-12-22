import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'

interface FalhaAoCarregarProps {
  mensagem: string
  detalhe?: ReactNode
  onTentarDeNovo: () => void
}

export function FalhaAoCarregar({ mensagem, detalhe, onTentarDeNovo }: FalhaAoCarregarProps) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
      <CircleAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>
        <p>
          {mensagem}{' '}
          <button type="button" onClick={onTentarDeNovo} className="cursor-pointer font-semibold underline underline-offset-2">
            Tentar de novo
          </button>
        </p>
        {detalhe && <p className="mt-1">{detalhe}</p>}
      </div>
    </div>
  )
}
