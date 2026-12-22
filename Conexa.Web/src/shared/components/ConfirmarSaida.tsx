import { useEffect } from 'react'
import { useBlocker } from 'react-router'
import { Dialogo } from './Dialogo'

interface ConfirmarSaidaProps {
  ativo: boolean
}

export function ConfirmarSaida({ ativo }: ConfirmarSaidaProps) {
  const bloqueio = useBlocker(({ currentLocation, nextLocation }) => ativo && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!ativo) return
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [ativo])

  function continuarEditando() {
    if (bloqueio.state === 'blocked') bloqueio.reset()
  }

  function sair() {
    if (bloqueio.state === 'blocked') bloqueio.proceed()
  }

  return (
    <Dialogo aberto={bloqueio.state === 'blocked'} titulo="Sair sem salvar?" onFechar={continuarEditando} estreito>
      <p className="text-sm text-texto">O que você mudou neste formulário ainda não foi salvo e vai se perder.</p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={sair}
          className="cursor-pointer rounded-lg border border-borda-forte bg-campo px-4 py-2 text-sm font-semibold text-perigo transition-colors hover:border-perigo"
        >
          Sair sem salvar
        </button>
        <button
          type="button"
          onClick={continuarEditando}
          className="cursor-pointer rounded-lg bg-aero-800 px-4 py-2 text-sm font-semibold text-sobre-cor transition-colors hover:bg-aero-700"
        >
          Continuar editando
        </button>
      </div>
    </Dialogo>
  )
}
