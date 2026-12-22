import type { CSSProperties, ReactNode } from 'react'

interface FichaIndiceProps {
  rotulo: string
  valor: ReactNode
  detalhe?: string
  ordem?: number
  ativo?: boolean
  onClick?: () => void
}

const INCLINACOES = [-0.5, 0.4, -0.3, 0.5]

export function FichaIndice({ rotulo, valor, detalhe, ordem = 0, ativo, onClick }: FichaIndiceProps) {
  const estilo = {
    '--ordem': ordem,
    '--inclinacao': `${INCLINACOES[ordem % INCLINACOES.length]}deg`,
  } as CSSProperties

  const classeFicha = `relative block h-full w-full rounded-md border bg-ficha px-4 py-3 text-left shadow-cartao transition-transform duration-200 hover:rotate-0 ${
    ativo ? 'border-(--secao-escura) ring-1 ring-(--secao-escura)' : 'rotate-(--inclinacao) border-borda'
  }`

  const conteudo = (
    <>
      <p className="border-b-2 border-(--secao) pb-1.5 text-xs font-semibold text-texto">{rotulo}</p>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
        <span className="text-2xl leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{valor}</span>
        {detalhe && <span className="text-xs text-texto-suave">{detalhe}</span>}
      </p>
    </>
  )

  return (
    <div style={estilo} className="entrar">
      {onClick ? (
        <button type="button" aria-pressed={ativo} onClick={onClick} className={`${classeFicha} cursor-pointer`}>
          {conteudo}
        </button>
      ) : (
        <div className={classeFicha}>{conteudo}</div>
      )}
    </div>
  )
}
