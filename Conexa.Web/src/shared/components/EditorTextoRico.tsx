import { useRef, type KeyboardEvent } from 'react'
import { Bold, Italic, Strikethrough, Underline, type LucideIcon } from 'lucide-react'
import { MARCADORES, type Marcacao } from '@/shared/utils/textoRico'
import type { AtributosDoCampo } from './Campo'
import { classeEntrada } from './estilos'

const BOTOES: { marcacao: Marcacao; rotulo: string; atalho?: string; Icone: LucideIcon }[] = [
  { marcacao: 'negrito', rotulo: 'Negrito', atalho: 'b', Icone: Bold },
  { marcacao: 'italico', rotulo: 'Itálico', atalho: 'i', Icone: Italic },
  { marcacao: 'sublinhado', rotulo: 'Sublinhado', atalho: 'u', Icone: Underline },
  { marcacao: 'riscado', rotulo: 'Riscado', Icone: Strikethrough },
]

interface EditorTextoRicoProps {
  valor: string
  onChange: (valor: string) => void
  atributos: AtributosDoCampo
  placeholder?: string
  maxLength?: number
  linhas?: number
}

export function EditorTextoRico({ valor, onChange, atributos, placeholder, maxLength, linhas = 3 }: EditorTextoRicoProps) {
  const campo = useRef<HTMLTextAreaElement>(null)

  function aplicar(marcacao: Marcacao) {
    const area = campo.current
    if (!area) return
    const marcador = MARCADORES[marcacao]
    const { selectionStart: inicio, selectionEnd: fim } = area
    const antes = valor.slice(0, inicio)
    const selecionado = valor.slice(inicio, fim)
    const depois = valor.slice(fim)

    const jaMarcado = antes.endsWith(marcador) && depois.startsWith(marcador)
    const novo = jaMarcado
      ? antes.slice(0, -marcador.length) + selecionado + depois.slice(marcador.length)
      : antes + marcador + selecionado + marcador + depois
    const deslocamento = jaMarcado ? -marcador.length : marcador.length

    if (maxLength && novo.length > maxLength) return
    onChange(novo)
    requestAnimationFrame(() => {
      area.focus()
      area.setSelectionRange(inicio + deslocamento, fim + deslocamento)
    })
  }

  function atalho(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(evento.ctrlKey || evento.metaKey)) return
    const botao = BOTOES.find((b) => b.atalho === evento.key.toLowerCase())
    if (!botao) return
    evento.preventDefault()
    aplicar(botao.marcacao)
  }

  return (
    <div className="overflow-hidden rounded-lg border border-borda-forte bg-campo focus-within:border-aero-500 focus-within:ring-2 focus-within:ring-aero-100 has-aria-invalid:border-perigo">
      <div role="toolbar" aria-label="Formatação do texto" className="flex items-center gap-0.5 border-b border-borda bg-papel-2 px-1.5 py-1">
        {BOTOES.map(({ marcacao, rotulo, atalho: tecla, Icone }) => {
          const dica = tecla ? `${rotulo} (Ctrl+${tecla.toUpperCase()})` : rotulo
          return (
            <button
              key={marcacao}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => aplicar(marcacao)}
              aria-label={dica}
              title={dica}
              className="grid size-8 cursor-pointer place-items-center rounded-md text-aero-800 transition-colors hover:bg-campo hover:shadow-cartao"
            >
              <Icone size={16} strokeWidth={2.25} aria-hidden="true" />
            </button>
          )
        })}
        <span className="ml-auto pr-1 font-mono text-mini text-texto-suave">**negrito** *itálico* __sublinhado__ ~~riscado~~</span>
      </div>
      <textarea
        {...atributos}
        ref={campo}
        rows={linhas}
        value={valor}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={atalho}
        placeholder={placeholder}
        className={`${classeEntrada} resize-y rounded-none border-0 focus:ring-0`}
      />
    </div>
  )
}
