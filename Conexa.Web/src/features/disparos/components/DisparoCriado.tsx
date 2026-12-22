import { Link } from 'react-router'
import { ChartColumn, CircleCheck, Plus } from 'lucide-react'
import { classeBotaoPrincipal, classeBotaoSecundario } from '@/shared/components/estilos'
import { plural } from '@/shared/utils/texto'
import { descreverPrazo } from '../prazo'
import type { DisparoCriadoInfo } from '../types'

interface DisparoCriadoProps {
  disparo: DisparoCriadoInfo
  onCriarOutro: () => void
}

export function DisparoCriado({ disparo, onCriarOutro }: DisparoCriadoProps) {
  return (
    <div role="status" className="entrar mx-auto max-w-xl">
      <div className="fita relative rounded-lg border border-borda bg-ficha px-8 pt-9 pb-7 text-center shadow-papel">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-ok-fundo text-ok">
          <CircleCheck size={30} aria-hidden="true" />
        </span>
        <h2 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-aero-800 outline-none">
          Disparo feito!
        </h2>
        <p className="mt-1 text-sm text-texto-suave">
          O formulário foi para {plural(disparo.quantidadeEnvios, 'egresso', 'egressos')}.
        </p>

        <div className="mt-6 rounded-lg border border-borda bg-campo/70 px-4 py-4 text-left">
          <p className="font-semibold break-words text-aero-800">{disparo.nome}</p>
          <p className="mt-0.5 text-sm text-texto-suave">Respostas até {descreverPrazo(new Date(disparo.dataLimite))}.</p>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={`/resultados/${disparo.idFormulario}`}
            className={classeBotaoPrincipal}
          >
            <ChartColumn size={16} aria-hidden="true" />
            Ver resultados
          </Link>
          <button
            type="button"
            onClick={onCriarOutro}
            className={classeBotaoSecundario}
          >
            <Plus size={16} aria-hidden="true" />
            Criar outro disparo
          </button>
        </div>
      </div>
    </div>
  )
}
