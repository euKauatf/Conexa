import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'

export interface AtributosDoCampo {
  id: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

interface CampoProps {
  id: string
  rotulo: string
  obrigatorio?: boolean
  ajuda?: ReactNode
  erro?: string
  grupo?: boolean
  extra?: ReactNode
  children: (atributos: AtributosDoCampo) => ReactNode
}

export function Campo({ id, rotulo, obrigatorio, ajuda, erro, grupo, extra, children }: CampoProps) {
  const idAjuda = ajuda ? `${id}-ajuda` : undefined
  const idErro = erro ? `${id}-erro` : undefined
  const descricao = [idAjuda, idErro].filter(Boolean).join(' ') || undefined
  const atributos: AtributosDoCampo = { id, 'aria-invalid': erro ? true : undefined, 'aria-describedby': descricao }

  const titulo = (
    <>
      {rotulo}
      {obrigatorio ? (
        <span className="ml-1 text-perigo" aria-hidden="true">
          *
        </span>
      ) : (
        <span className="ml-1.5 text-xs font-normal text-texto-suave">opcional</span>
      )}
      {obrigatorio && <span className="sr-only"> (obrigatório)</span>}
    </>
  )

  const rodape = (
    <>
      {ajuda && (
        <p id={idAjuda} className="mt-1.5 text-xs text-texto-suave">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={idErro} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-perigo">
          <CircleAlert size={14} aria-hidden="true" />
          {erro}
        </p>
      )}
    </>
  )

  const cabecalhoClasse = 'mb-2 flex items-center justify-between gap-3 text-sm font-medium text-aero-800'

  if (grupo) {
    return (
      <fieldset id={id} tabIndex={-1} aria-describedby={descricao} className="outline-none">
        <div className={cabecalhoClasse}>
          <legend>{titulo}</legend>
          {extra}
        </div>
        {children(atributos)}
        {rodape}
      </fieldset>
    )
  }

  return (
    <div>
      <div className={cabecalhoClasse}>
        <label htmlFor={id}>{titulo}</label>
        {extra}
      </div>
      {children(atributos)}
      {rodape}
    </div>
  )
}
