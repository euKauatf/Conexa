import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { normalizar } from '@/shared/utils/texto'
import type { AtributosDoCampo } from './Campo'
import { classeEntrada } from './estilos'

export interface CriacaoNoSeletor {
  rotulo: string
  onCriar: (texto: string) => void
}

export interface ItemPesquisavel {
  id: number
  titulo: string
  detalhe?: string
}

interface SeletorPesquisavelProps {
  itens: ItemPesquisavel[]
  selecionados: number[]
  onChange: (selecionados: number[]) => void
  atributos: AtributosDoCampo
  placeholder: string
  carregando?: boolean
  criacao?: CriacaoNoSeletor
}

export function SeletorPesquisavel({ itens, selecionados, onChange, atributos, placeholder, carregando, criacao }: SeletorPesquisavelProps) {
  const [busca, setBusca] = useState('')

  const filtrados = useMemo(() => {
    const termo = normalizar(busca)
    if (!termo) return itens
    return itens.filter((item) => normalizar(`${item.titulo} ${item.detalhe ?? ''}`).includes(termo))
  }, [itens, busca])

  const escolhidos = itens.filter((item) => selecionados.includes(item.id))

  function criar() {
    criacao?.onCriar(busca.trim())
    setBusca('')
  }

  function alternar(id: number) {
    onChange(selecionados.includes(id) ? selecionados.filter((v) => v !== id) : [...selecionados, id])
  }

  return (
    <div className="space-y-2">
      {escolhidos.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selecionados">
          {escolhidos.map((item) => (
            <li
              key={item.id}
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-aero-200 bg-aero-50 py-1 pr-1 pl-2.5 text-xs text-aero-800"
            >
              <span className="truncate">{item.titulo}</span>
              <button
                type="button"
                onClick={() => alternar(item.id)}
                aria-label={`Remover ${item.titulo}`}
                className="grid size-5 shrink-0 cursor-pointer place-items-center rounded hover:bg-aero-100"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="overflow-hidden rounded-lg border border-borda-forte bg-campo">
        <div className="relative border-b border-borda">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
          <input
            {...atributos}
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              if (criacao && busca.trim() && filtrados.length === 0) criar()
            }}
            placeholder={placeholder}
            className={`${classeEntrada} rounded-none border-0 pl-9 focus:ring-0`}
          />
        </div>

        <ul className="max-h-52 overflow-y-auto py-1" aria-label="Opções">
          {carregando &&
            Array.from({ length: 3 }, (_, i) => (
              <li key={i} className="px-3 py-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-papel-3" />
              </li>
            ))}

          {!carregando && filtrados.length === 0 && <li className="px-3 py-3 text-sm text-texto-suave">Nada encontrado.</li>}

          {filtrados.map((item) => {
            const marcado = selecionados.includes(item.id)
            return (
              <li key={item.id}>
                <label className="flex cursor-pointer items-start gap-3 px-3 py-2 transition-colors hover:bg-linha-ativa">
                  <input
                    type="checkbox"
                    checked={marcado}
                    onChange={() => alternar(item.id)}
                    className="mt-0.5 size-4 shrink-0 cursor-pointer accent-aero-700"
                  />
                  <span className="min-w-0 text-sm">
                    <span className="block text-texto">{item.titulo}</span>
                    {item.detalhe && <span className="block text-xs text-texto-suave">{item.detalhe}</span>}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>

        {criacao && !carregando && (
          <button
            type="button"
            onClick={criar}
            className="flex w-full cursor-pointer items-center gap-2 border-t border-dashed border-aero-300 bg-aero-50 px-3 py-2.5 text-left text-sm font-medium text-aero-800 transition-colors hover:bg-aero-100"
          >
            <Plus size={16} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">
              {criacao.rotulo}
              {busca.trim() && ` “${busca.trim()}”`}
            </span>
          </button>
        )}

        <p className="border-t border-borda bg-papel-2 px-3 py-1.5 text-xs text-texto-suave">
          {selecionados.length} selecionado{selecionados.length === 1 ? '' : 's'} · {filtrados.length} de {itens.length}
        </p>
      </div>
    </div>
  )
}
