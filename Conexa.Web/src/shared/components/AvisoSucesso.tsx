import { CircleCheck, X } from 'lucide-react'

interface AvisoSucessoProps {
  mensagem: string
  onFechar: () => void
}

export function AvisoSucesso({ mensagem, onFechar }: AvisoSucessoProps) {
  if (!mensagem) return null
  return (
    <p role="status" className="flex items-center gap-2 rounded-md border border-ok/25 bg-ok-fundo [background-image:var(--textura-papel)] shadow-cartao px-4 py-2.5 text-sm text-ok">
      <CircleCheck size={17} className="shrink-0" aria-hidden="true" />
      {mensagem}
      <button type="button" onClick={onFechar} aria-label="Fechar aviso" className="ml-auto cursor-pointer rounded p-0.5 hover:bg-campo/60">
        <X size={15} aria-hidden="true" />
      </button>
    </p>
  )
}
