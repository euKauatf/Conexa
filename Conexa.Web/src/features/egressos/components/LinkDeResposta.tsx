import { useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'

const classeBotao =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-borda-forte bg-campo px-2.5 py-1 text-xs font-medium text-aero-800 transition-colors hover:border-aero-400'

export function LinkDeResposta({ codigo }: { codigo: string }) {
  const [copiado, setCopiado] = useState(false)
  const endereco = `${window.location.origin}/responder/${codigo}`

  async function copiar() {
    try {
      await navigator.clipboard.writeText(endereco)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button type="button" onClick={copiar} className={classeBotao}>
        {copiado ? <Check size={13} className="text-ok" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
        <span aria-live="polite">{copiado ? 'Link copiado' : 'Copiar link de resposta'}</span>
      </button>
      <a href={endereco} target="_blank" rel="noopener noreferrer" className={classeBotao}>
        <ExternalLink size={13} aria-hidden="true" />
        Abrir
      </a>
    </div>
  )
}
