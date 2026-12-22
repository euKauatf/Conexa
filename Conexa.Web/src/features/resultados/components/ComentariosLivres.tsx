import { useState } from 'react'
import { Quote } from 'lucide-react'

const VISIVEIS = 4

export function ComentariosLivres({ textos }: { textos: string[] }) {
  const [todos, setTodos] = useState(false)
  const lista = todos ? textos : textos.slice(0, VISIVEIS)

  return (
    <div>
      <ul className="space-y-2">
        {lista.map((texto, indice) => (
          <li key={indice} className="bg-ficha flex gap-2.5 rounded-md border border-borda px-3.5 py-2.5 text-sm leading-relaxed text-texto shadow-cartao">
            <Quote size={14} className="mt-1 shrink-0 text-pasta-500" aria-hidden="true" />
            <p className="break-words whitespace-pre-line">{texto}</p>
          </li>
        ))}
      </ul>
      {textos.length > VISIVEIS && (
        <button
          type="button"
          onClick={() => setTodos((atual) => !atual)}
          className="mt-3 cursor-pointer text-sm font-medium text-aero-600 underline underline-offset-2 hover:text-aero-800"
        >
          {todos ? 'Mostrar menos' : `Mostrar todos os ${textos.length} comentários`}
        </button>
      )}
    </div>
  )
}
