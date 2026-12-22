import type { CSSProperties, ReactNode } from 'react'

interface FichaIndiceProps {
  rotulo: string
  valor: ReactNode
  detalhe?: string
  ordem?: number
  ativo?: boolean
  onClick?: () => void
}

export function FichaIndice({ rotulo, valor, detalhe, ordem = 0, ativo, onClick }: FichaIndiceProps) {
  const estilo = { '--ordem': ordem } as CSSProperties

  const classeFicha = `block h-full w-full rounded-lg border bg-ficha px-4 py-3 text-left shadow-cartao ${
    ativo ? 'border-aero-500 ring-1 ring-aero-500' : 'border-borda'
  }`

  const conteudo = (
    <>
      <p className="text-xs font-medium text-texto-suave">{rotulo}</p>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{valor}</span>
        {detalhe && <span className="text-xs text-texto-suave">{detalhe}</span>}
      </p>
    </>
  )

  return (
    <div style={estilo} className="entrar">
      {onClick ? (
        <button type="button" aria-pressed={ativo} onClick={onClick} className={`${classeFicha} cursor-pointer transition-colors hover:border-aero-500`}>
          {conteudo}
        </button>
      ) : (
        <div className={classeFicha}>{conteudo}</div>
      )}
    </div>
  )
}
