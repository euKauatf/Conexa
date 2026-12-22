import { rotuloTipoPergunta, type TipoPergunta } from '@/domain'
import { ICONE_DO_TIPO } from './iconesTipo'

export function TipoPerguntaBadge({ tipo }: { tipo: TipoPergunta }) {
  const Icone = ICONE_DO_TIPO[tipo]

  return (
    <span className="inline-flex items-center gap-1.5 align-top text-sm whitespace-nowrap text-texto">
      <Icone size={15} className="text-texto-suave" aria-hidden="true" />
      {rotuloTipoPergunta[tipo]}
    </span>
  )
}
