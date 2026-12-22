import { CircleAlert, LoaderCircle, Send } from 'lucide-react'
import { Dialogo } from '@/shared/components/Dialogo'
import { classeBotaoPrincipal, classeBotaoSecundario } from '@/shared/components/estilos'
import { plural } from '@/shared/utils/texto'
import { descreverPrazo } from '../prazo'
import type { NovoDisparo } from '../types'

interface ConfirmarDisparoProps {
  disparo: NovoDisparo | null
  tituloFormulario: string
  titulosEtiquetas: string[]
  quantidade: number
  pendente: boolean
  erro: string
  onConfirmar: () => void
  onFechar: () => void
}

export function ConfirmarDisparo({
  disparo,
  tituloFormulario,
  titulosEtiquetas,
  quantidade,
  pendente,
  erro,
  onConfirmar,
  onFechar,
}: ConfirmarDisparoProps) {
  const dados = disparo && [
    { rotulo: 'Disparo', valor: disparo.nome },
    { rotulo: 'Formulário', valor: tituloFormulario },
    { rotulo: 'Público', valor: titulosEtiquetas.join(', ') },
    { rotulo: 'Responder até', valor: descreverPrazo(new Date(disparo.dataLimite)) },
  ]

  return (
    <Dialogo aberto={disparo !== null} titulo="Confirmar disparo" onFechar={onFechar} estreito>
      <p className="text-sm text-texto">
        O formulário vai para <strong className="font-semibold text-aero-800">{plural(quantidade, 'egresso', 'egressos')}</strong> assim que você confirmar.
      </p>

      <dl className="mt-4 space-y-3 rounded-lg border border-borda bg-campo/70 p-4 text-sm">
        {dados?.map(({ rotulo, valor }) => (
          <div key={rotulo}>
            <dt className="text-xs text-texto-suave">{rotulo}</dt>
            <dd className="font-medium break-words text-aero-800">{valor}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-sm font-medium text-perigo">
        Depois de enviado, o disparo não pode ser desfeito e as perguntas do formulário ficam travadas.
      </p>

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
          className={classeBotaoSecundario}
        >
          Voltar e revisar
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          disabled={pendente}
          className={classeBotaoPrincipal}
        >
          {pendente ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
          {pendente ? 'Disparando…' : 'Disparar agora'}
        </button>
      </div>
    </Dialogo>
  )
}
