import { useState } from 'react'
import { useLocation } from 'react-router'
import { DisparoCriado } from '../components/DisparoCriado'
import { FormularioDeDisparo } from '../components/FormularioDeDisparo'
import type { DisparoCriadoInfo } from '../types'

export function CriarDisparoPage() {
  const { key: visita } = useLocation()
  const [visitaAtual, setVisitaAtual] = useState(visita)
  const [criado, setCriado] = useState<DisparoCriadoInfo | null>(null)

  if (visita !== visitaAtual) {
    setVisitaAtual(visita)
    setCriado(null)
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-[1.65rem] font-semibold tracking-tight text-aero-800">Criar disparo</h1>
        <p className="mt-1 max-w-2xl text-sm text-texto-suave">
          Escolha o formulário, o público e o prazo. Cada egresso recebe um link só dele para responder.
        </p>
      </header>

      {criado ? <DisparoCriado disparo={criado} onCriarOutro={() => setCriado(null)} /> : <FormularioDeDisparo onCriado={setCriado} />}
    </section>
  )
}
