import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ChevronDown, Search } from 'lucide-react'

const classeControle = 'h-10 rounded-lg border text-sm outline-none transition-colors focus-visible:border-aero-600 focus-visible:ring-2 focus-visible:ring-aero-200'

function classeDoEstado(ativo: boolean) {
  return ativo ? 'border-aero-600 bg-aero-50 font-medium text-aero-800' : 'border-borda-forte bg-campo text-texto hover:border-aero-400'
}

interface BarraDeFiltrosProps {
  children: ReactNode
  faixa?: ReactNode
}

export function BarraDeFiltros({ children, faixa }: BarraDeFiltrosProps) {
  return (
    <div role="search" aria-label="Filtros da lista" className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">{children}</div>
      {faixa}
    </div>
  )
}

interface CampoDeBuscaProps {
  rotulo: string
  placeholder: string
  valor: string
  onChange: (valor: string) => void
}

export function CampoDeBusca({ rotulo, placeholder, valor, onChange }: CampoDeBuscaProps) {
  return (
    <div className="relative min-w-52 flex-[1.3]">
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
      <input
        type="search"
        aria-label={rotulo}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${classeControle} w-full border-borda-forte bg-campo pr-3 pl-9 text-texto placeholder:text-texto-suave hover:border-aero-400`}
      />
    </div>
  )
}

export interface OpcaoDeFiltro<T extends string> {
  valor: T
  rotulo: string
  indisponivel?: boolean
}

interface FiltroDeEscolhaProps<T extends string> {
  rotulo: string
  opcoes: OpcaoDeFiltro<T>[]
  valor: T
  onChange: (valor: T) => void
  rotuloVisivel?: boolean
}

export function FiltroDeEscolha<T extends string>({ rotulo, opcoes, valor, onChange, rotuloVisivel }: FiltroDeEscolhaProps<T>) {
  const seletor = (
    <span className={`relative block ${rotuloVisivel ? '' : 'min-w-40 flex-1'}`}>
      <select
        aria-label={rotulo}
        title={rotuloVisivel ? undefined : rotulo}
        value={valor}
        onChange={(e) => onChange(e.target.value as T)}
        className={`${classeControle} w-full cursor-pointer appearance-none truncate pr-8 pl-3 ${classeDoEstado(valor !== opcoes[0]?.valor)}`}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor} disabled={opcao.indisponivel}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
    </span>
  )

  if (!rotuloVisivel) return seletor

  return (
    <label className="block space-y-1 p-2">
      <span className="block text-xs font-medium text-texto-suave">{rotulo}</span>
      {seletor}
    </label>
  )
}

interface FiltroSuspensoProps {
  rotulo: string
  resumo?: string
  children: ReactNode
}

export function FiltroSuspenso({ rotulo, resumo, children }: FiltroSuspensoProps) {
  const [aberto, setAberto] = useState(false)
  const raiz = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const idPainel = useId()

  useEffect(() => {
    if (!aberto) return
    function fecharFora(evento: PointerEvent) {
      if (!raiz.current?.contains(evento.target as Node)) setAberto(false)
    }
    function fecharComEsc(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return
      setAberto(false)
      botao.current?.focus()
    }
    document.addEventListener('pointerdown', fecharFora)
    document.addEventListener('keydown', fecharComEsc)
    return () => {
      document.removeEventListener('pointerdown', fecharFora)
      document.removeEventListener('keydown', fecharComEsc)
    }
  }, [aberto])

  return (
    <div
      ref={raiz}
      className="relative min-w-40 flex-1"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setAberto(false)
      }}
    >
      <button
        ref={botao}
        type="button"
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={() => setAberto((atual) => !atual)}
        className={`${classeControle} flex w-full cursor-pointer items-center justify-between gap-2 px-3 text-left ${classeDoEstado(Boolean(resumo))}`}
      >
        <span className="truncate">{resumo ?? rotulo}</span>
        <ChevronDown size={15} className={`shrink-0 text-texto-suave transition-transform ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {aberto && (
        <div
          id={idPainel}
          role="group"
          aria-label={rotulo}
          className="absolute top-full right-0 z-20 mt-1.5 max-h-80 w-72 overflow-y-auto rounded-lg border border-borda-forte bg-campo p-2 shadow-papel"
        >
          {children}
        </div>
      )}
    </div>
  )
}

const INCLINACOES = [-0.7, 0.5, -0.4, 0.6]

export interface ChipDeFiltro<T> {
  valor: T
  rotulo: string
  contagem?: number
}

interface ChipsDeFiltroProps<T extends string | number> {
  rotulo: string
  rotuloTodos: string
  opcoes: ChipDeFiltro<T>[]
  selecionados: T[]
  onChange: (selecionados: T[]) => void
}

export function ChipsDeFiltro<T extends string | number>({ rotulo, rotuloTodos, opcoes, selecionados, onChange }: ChipsDeFiltroProps<T>) {
  const carregadas = opcoes.every((opcao) => opcao.contagem !== undefined)
  const total = carregadas ? opcoes.reduce((soma, opcao) => soma + (opcao.contagem ?? 0), 0) : undefined

  function alternar(valor: T) {
    onChange(selecionados.includes(valor) ? selecionados.filter((v) => v !== valor) : [...selecionados, valor])
  }

  return (
    <div role="group" aria-label={rotulo} className="flex flex-wrap gap-2.5">
      <Chip ordem={0} rotulo={rotuloTodos} contagem={total} ativo={selecionados.length === 0} onClick={() => onChange([])} />
      {opcoes.map((opcao, indice) => (
        <Chip
          ordem={indice + 1}
          key={opcao.valor}
          rotulo={opcao.rotulo}
          contagem={opcao.contagem}
          ativo={selecionados.includes(opcao.valor)}
          onClick={() => alternar(opcao.valor)}
        />
      ))}
    </div>
  )
}

interface ChipProps {
  ordem: number
  rotulo: string
  contagem?: number
  ativo: boolean
  onClick: () => void
}

function Chip({ ordem, rotulo, contagem, ativo, onClick }: ChipProps) {
  const estilo = { '--inclinacao': `${INCLINACOES[ordem % INCLINACOES.length]}deg` } as CSSProperties

  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      style={estilo}
      className={`post-it flex h-10 cursor-pointer items-center gap-2 px-3.5 text-left text-sm whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 hover:rotate-0 ${
        ativo
          ? 'font-semibold [--cor-post-it:var(--secao)] ring-[1.5px] ring-(--secao-escura)'
          : 'rotate-(--inclinacao) [--cor-post-it:var(--secao-media)]'
      }`}
    >
      {rotulo}
      <span className="font-semibold tabular-nums">{contagem ?? '–'}</span>
    </button>
  )
}
