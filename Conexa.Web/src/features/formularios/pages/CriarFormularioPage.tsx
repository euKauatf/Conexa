import { useState } from 'react'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { ACAO_PUBLICAR, ACAO_RASCUNHO } from '../acoes'
import { EditorDeFormulario } from '../components/EditorDeFormulario'
import { FormularioCriado } from '../components/FormularioCriado'
import { useCriarFormulario } from '../hooks/useCriarFormulario'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { RASCUNHO_FORMULARIO_VAZIO } from '../rascunho'
import type { FormularioCriadoInfo } from '../types'

export function CriarFormularioPage() {
  const [criado, setCriado] = useState<FormularioCriadoInfo | null>(null)
  const opcoes = useOpcoesFormulario()
  const criar = useCriarFormulario()

  return (
    <section className="space-y-5">
      <CabecalhoDaPagina
        titulo="Criar formulário"
        descricao="Monte o formulário com perguntas do banco, na ordem em que o egresso vai responder. Depois de publicado, ele pode ir num disparo."
      />

      {criado ? (
        <FormularioCriado formulario={criado} etiquetas={opcoes.data?.etiquetas ?? []} onCriarOutro={() => setCriado(null)} />
      ) : (
        <EditorDeFormulario
          inicial={RASCUNHO_FORMULARIO_VAZIO}
          acoes={[ACAO_PUBLICAR, ACAO_RASCUNHO]}
          rotuloLimpar="Limpar formulário"
          onSalvar={async (dados) => setCriado(await criar.mutateAsync(dados))}
        />
      )}
    </section>
  )
}
