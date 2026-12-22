import { useState } from 'react'
import { CabecalhoDaPagina } from '@/shared/components/CabecalhoDaPagina'
import { FormularioDePergunta } from '../components/FormularioDePergunta'
import { PerguntaCriada } from '../components/PerguntaCriada'
import { useCriarPergunta } from '../hooks/useCriarPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import type { PerguntaCriadaInfo } from '../types'

export function CriarPerguntaPage() {
  const [criada, setCriada] = useState<PerguntaCriadaInfo | null>(null)
  const opcoes = useOpcoesPergunta()
  const criar = useCriarPergunta()

  return (
    <section className="space-y-5">
      <CabecalhoDaPagina
        titulo="Criar pergunta"
        descricao="A pergunta entra no banco e pode ser usada em qualquer formulário. As etiquetas dizem de que tema ela trata."
      />

      {criada ? (
        <PerguntaCriada pergunta={criada} etiquetas={opcoes.data?.etiquetas ?? []} onCriarOutra={() => setCriada(null)} />
      ) : (
        <FormularioDePergunta onSalvar={async (dados) => setCriada(await criar.mutateAsync(dados))} />
      )}
    </section>
  )
}
