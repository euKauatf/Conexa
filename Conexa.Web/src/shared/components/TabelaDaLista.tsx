import type { ReactNode } from 'react'
import { Link } from 'react-router'

export interface ColunaDaLista {
  titulo: string
  centralizada?: boolean
  oculta?: boolean
}

interface TabelaDaListaProps {
  rotulo: string
  colunas: ColunaDaLista[]
  carregando: boolean
  compacta?: boolean
  vazio?: ReactNode
  rodape?: ReactNode
  children: ReactNode
}

const LINHAS_DO_ESQUELETO = 6

function espacoDaColuna(centralizada?: boolean, compacta?: boolean) {
  if (centralizada) return 'px-2 text-center'
  return compacta ? 'px-2.5 first:pl-4' : 'px-4'
}

export function TabelaDaLista({ rotulo, colunas, carregando, compacta, vazio, rodape, children }: TabelaDaListaProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-borda bg-ficha shadow-cartao">
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm" aria-label={rotulo} aria-busy={carregando}>
          <thead>
            <tr className="border-b border-borda bg-papel-2 text-left">
              {colunas.map(({ titulo, centralizada, oculta }) => (
                <th
                  key={titulo}
                  scope="col"
                  className={`py-2.5 text-xs font-semibold whitespace-nowrap text-aero-800 ${espacoDaColuna(centralizada, compacta)}`}
                >
                  {oculta ? <span className="sr-only">{titulo}</span> : titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {carregando &&
              Array.from({ length: LINHAS_DO_ESQUELETO }, (_, i) => (
                <tr key={i} className="border-b border-borda last:border-0">
                  <td colSpan={colunas.length} className="px-4 py-4">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-papel-3" />
                  </td>
                </tr>
              ))}
            {children}
            {vazio && (
              <tr>
                <td colSpan={colunas.length} className="px-4 py-12 text-center">
                  {vazio}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {rodape}
    </div>
  )
}

interface LinhaDaListaProps {
  destacada?: boolean
  selecionada?: boolean
  children: ReactNode
}

export function LinhaDaLista({ destacada, selecionada, children }: LinhaDaListaProps) {
  const fundo = destacada ? 'bg-ok-fundo' : selecionada ? 'bg-aero-50' : 'hover:bg-linha-ativa'
  return <tr className={`border-b border-borda align-top transition-colors last:border-0 ${fundo}`}>{children}</tr>
}

export function SeloDeDestaque({ children }: { children: ReactNode }) {
  return <span className="ml-2 inline-block rounded bg-ok px-1.5 py-0.5 align-middle text-mini font-semibold text-sobre-cor">{children}</span>
}

interface ListaVaziaProps {
  mensagem: string
  onLimparFiltros?: () => void
  acao?: { rotulo: string; para: string }
}

const classeAcao = 'mt-2 inline-block cursor-pointer text-sm font-semibold text-aero-600 underline underline-offset-2 hover:text-aero-800'

export function ListaVazia({ mensagem, onLimparFiltros, acao }: ListaVaziaProps) {
  return (
    <>
      <p className="text-texto-suave">{mensagem}</p>
      {onLimparFiltros && (
        <button type="button" onClick={onLimparFiltros} className={classeAcao}>
          Limpar filtros
        </button>
      )}
      {!onLimparFiltros && acao && (
        <Link to={acao.para} className={classeAcao}>
          {acao.rotulo}
        </Link>
      )}
    </>
  )
}
