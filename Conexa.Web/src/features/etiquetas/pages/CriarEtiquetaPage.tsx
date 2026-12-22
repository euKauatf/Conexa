import { useState } from 'react'
import { useLocation } from 'react-router'
import type { Etiqueta } from '@/domain'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { EtiquetaCriada } from '../components/EtiquetaCriada'
import { FormularioDeEtiqueta } from '../components/FormularioDeEtiqueta'
import { useCriarEtiqueta } from '../hooks/useCriarEtiqueta'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import { RASCUNHO_ETIQUETA_VAZIO } from '../rascunho'

export function CriarEtiquetaPage() {
  const { key: visita } = useLocation()
  const [visitaAtual, setVisitaAtual] = useState(visita)
  const [criada, setCriada] = useState<Etiqueta | null>(null)
  const opcoes = useOpcoesEtiqueta()
  const criar = useCriarEtiqueta()

  if (visita !== visitaAtual) {
    setVisitaAtual(visita)
    setCriada(null)
  }

  return (
    <section className="space-y-5">
      <CabecalhoDaPagina
        titulo="Criar etiqueta"
        descricao="Uma etiqueta guarda um público (cursos, períodos e situações) e o liga aos formulários e perguntas do mesmo tema. Depois ela ajuda a montar os disparos."
      />

      {criada ? (
        <EtiquetaCriada etiqueta={criada} opcoes={opcoes.data} onCriarOutra={() => setCriada(null)} />
      ) : (
        <FormularioDeEtiqueta
          inicial={RASCUNHO_ETIQUETA_VAZIO}
          textoBotao="Salvar etiqueta"
          rotuloLimpar="Limpar formulário"
          onSalvar={async (dados) => setCriada(await criar.mutateAsync(dados))}
        />
      )}
    </section>
  )
}
