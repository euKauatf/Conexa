import { useState } from 'react'
import { Link } from 'react-router'
import { Search } from 'lucide-react'
import { classeEntrada } from '@/shared/components/estilos'
import { normalizar, plural } from '@/shared/utils/texto'
import type { FormularioDisponivel } from '../types'

const MINIMO_PARA_BUSCA = 6

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

interface SeletorDeFormularioProps {
  formularios: FormularioDisponivel[]
  selecionado?: number
  carregando: boolean
  invalido: boolean
  onChange: (idFormulario: number) => void
}

function descreverUso({ quantidadeDisparos, ultimoDisparo }: FormularioDisponivel): string {
  if (!ultimoDisparo) return 'nunca disparado'
  return `${plural(quantidadeDisparos, 'disparo', 'disparos')}, o último em ${formatoData.format(new Date(ultimoDisparo))}`
}

export function SeletorDeFormulario({ formularios, selecionado, carregando, invalido, onChange }: SeletorDeFormularioProps) {
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca)
  const visiveis = formularios.filter((f) => normalizar(f.titulo).includes(termo))

  if (carregando) {
    return (
      <div className="space-y-2" aria-busy="true" aria-label="Carregando formulários">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-papel-3" />
        ))}
      </div>
    )
  }

  if (formularios.length === 0) {
    return (
      <p className="rounded-lg border-2 border-dashed border-borda-forte px-6 py-8 text-center text-sm text-texto-suave">
        Nenhum formulário publicado.{' '}
        <Link to="/formularios/lista" className="font-semibold text-aero-600 underline underline-offset-2">
          Publique um formulário
        </Link>{' '}
        para poder disparar.
      </p>
    )
  }

  return (
    <div className="space-y-2">
      {formularios.length >= MINIMO_PARA_BUSCA && (
        <label className="relative block">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
          <span className="sr-only">Buscar formulário publicado</span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            placeholder="Buscar pelo título"
            className={`${classeEntrada} pl-9`}
          />
        </label>
      )}

      <div className="max-h-80 space-y-2 overflow-y-auto p-0.5">
        {visiveis.length === 0 && <p className="px-3 py-4 text-sm text-texto-suave">Nenhum formulário publicado com esse título.</p>}

        {visiveis.map((formulario) => (
          <label
            key={formulario.idFormulario}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border bg-campo px-4 py-3 transition-colors hover:border-aero-400 has-checked:border-aero-600 has-checked:bg-aero-50 has-focus-visible:ring-2 has-focus-visible:ring-aero-300 ${
              invalido ? 'border-perigo' : 'border-borda-forte'
            }`}
          >
            <input
              type="radio"
              name="formulario-do-disparo"
              value={formulario.idFormulario}
              checked={formulario.idFormulario === selecionado}
              onChange={() => onChange(formulario.idFormulario)}
              className="mt-1 size-4 shrink-0 cursor-pointer accent-aero-700"
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-aero-800">{formulario.titulo}</span>
              <span className="mt-0.5 block text-xs text-texto-suave">
                {plural(formulario.quantidadePerguntas, 'pergunta', 'perguntas')} · ~{formulario.minutosEstimados} min · {descreverUso(formulario)}
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
