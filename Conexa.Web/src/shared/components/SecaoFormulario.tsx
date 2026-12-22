import { useId, type CSSProperties, type ReactNode } from 'react'

interface SecaoFormularioProps {
  numero: number
  titulo: string
  descricao?: string
  extra?: ReactNode
  children: ReactNode
}

export function SecaoFormulario({ numero, titulo, descricao, extra, children }: SecaoFormularioProps) {
  const idTitulo = useId()

  return (
    <section
      className="entrar rounded-lg border border-borda bg-ficha shadow-cartao"
      style={{ '--ordem': numero } as CSSProperties}
      aria-labelledby={idTitulo}
    >
      <header className="flex flex-wrap items-start gap-3 border-b border-borda px-6 pt-5 pb-4">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--secao-media) text-sm font-semibold text-tinta">
          {numero}
        </span>
        <div className="min-w-48 flex-1">
          <h2 id={idTitulo} className="font-semibold text-aero-800">
            {titulo}
          </h2>
          {descricao && <p className="mt-0.5 text-sm text-texto-suave">{descricao}</p>}
        </div>
        {extra}
      </header>
      <div className="space-y-6 px-6 py-5">{children}</div>
    </section>
  )
}
