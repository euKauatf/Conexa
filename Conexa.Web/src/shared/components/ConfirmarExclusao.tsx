import type { ReactNode } from 'react'
import { CircleAlert, LoaderCircle, Lock, Trash2 } from 'lucide-react'
import { Dialogo } from './Dialogo'

export interface AcaoAlternativa {
  rotulo: string
  onClick: () => void
}

interface ConfirmarExclusaoProps {
  aberto: boolean
  titulo: string
  nome: string
  consequencia?: ReactNode
  bloqueio?: ReactNode
  alternativa?: AcaoAlternativa
  pendente: boolean
  erro?: string
  onConfirmar: () => void
  onFechar: () => void
}

export function ConfirmarExclusao({
  aberto,
  titulo,
  nome,
  consequencia,
  bloqueio,
  alternativa,
  pendente,
  erro,
  onConfirmar,
  onFechar,
}: ConfirmarExclusaoProps) {
  return (
    <Dialogo aberto={aberto} titulo={titulo} onFechar={onFechar} estreito>
      <p className="text-sm text-texto">
        <strong className="font-semibold text-aero-800">{nome}</strong>
      </p>

      {bloqueio ? (
        <div className="mt-4 flex gap-3 rounded-lg border border-pasta-300 bg-pasta-50 p-3 text-sm text-pasta-700">
          <Lock size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>{bloqueio}</div>
        </div>
      ) : (
        <div className="mt-3 space-y-2 text-sm text-texto-suave">
          {consequencia}
          <p className="font-medium text-perigo">Essa ação não pode ser desfeita.</p>
        </div>
      )}

      {erro && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
          <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {erro}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onFechar}
          disabled={pendente}
          className="cursor-pointer rounded-lg border border-borda-forte bg-campo px-4 py-2 text-sm font-semibold text-aero-800 transition-colors hover:border-aero-400 disabled:opacity-50"
        >
          {bloqueio ? 'Fechar' : 'Cancelar'}
        </button>
        {bloqueio && alternativa && (
          <button
            type="button"
            onClick={alternativa.onClick}
            disabled={pendente}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-aero-800 px-4 py-2 text-sm font-semibold text-sobre-cor transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70"
          >
            {pendente && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
            {alternativa.rotulo}
          </button>
        )}
        {!bloqueio && (
          <button
            type="button"
            onClick={onConfirmar}
            disabled={pendente}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-perigo px-4 py-2 text-sm font-semibold text-sobre-cor transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
          >
            {pendente ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <Trash2 size={15} aria-hidden="true" />}
            {pendente ? 'Excluindo…' : 'Excluir'}
          </button>
        )}
      </div>
    </Dialogo>
  )
}
