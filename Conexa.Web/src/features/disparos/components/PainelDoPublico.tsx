import type { ReactNode } from 'react'
import { Info, Users } from 'lucide-react'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { plural } from '@/shared/utils/texto'
import type { PublicoDoDisparo } from '../types'

interface PainelDoPublicoProps {
  temEtiqueta: boolean
  publico?: PublicoDoDisparo
  atualizando: boolean
  comErro: boolean
  onTentarDeNovo: () => void
}

function Linha({ rotulo, valor }: { rotulo: string; valor: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-texto-suave">{rotulo}</dt>
      <dd className="font-medium text-texto tabular-nums">{valor}</dd>
    </div>
  )
}

function Contagem({ publico }: { publico: PublicoDoDisparo }) {
  const { encaixados, jaResponderam, comLinkAberto, vaoReceber, porCurso } = publico

  return (
    <>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-[2.4rem] leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{vaoReceber}</span>
        <span className="text-sm text-texto-suave">{vaoReceber === 1 ? 'egresso vai receber' : 'egressos vão receber'}</span>
      </p>

      <dl className="mt-4 space-y-1.5 border-t border-dashed border-borda-forte pt-4 text-sm">
        <Linha rotulo="No público das etiquetas" valor={encaixados} />
        <Linha rotulo="Já responderam (ficam de fora)" valor={jaResponderam} />
      </dl>

      {porCurso.length > 0 && (
        <div className="mt-4 border-t border-dashed border-borda-forte pt-4">
          <p className="text-sm font-medium text-aero-800">Por curso</p>
          <ul className="mt-2 space-y-2.5">
            {porCurso.map((curso) => (
              <li key={curso.idCurso} className="text-sm">
                <div className="flex justify-between gap-3">
                  <span className="truncate text-texto-suave">{curso.nome}</span>
                  <span className="font-medium text-texto tabular-nums">{curso.quantidade}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-papel-3" aria-hidden="true">
                  <div className="h-full rounded-full bg-aero-500" style={{ width: `${(curso.quantidade / vaoReceber) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {comLinkAberto > 0 && (
        <p className="mt-4 flex gap-2 rounded-lg border border-pasta-300 bg-pasta-50 p-3 text-xs text-pasta-700">
          <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          {plural(comLinkAberto, 'egresso ainda tem', 'egressos ainda têm')} um link aberto deste formulário e {comLinkAberto === 1 ? 'vai' : 'vão'} receber outro.
        </p>
      )}
    </>
  )
}

export function PainelDoPublico({ temEtiqueta, publico, atualizando, comErro, onTentarDeNovo }: PainelDoPublicoProps) {
  return (
    <div className="fita rounded-lg border border-borda bg-ficha p-5 shadow-papel">
      <p className="text-xs font-semibold text-texto">Quem vai receber</p>

      {!temEtiqueta ? (
        <div className="py-6 text-center text-sm text-texto-suave">
          <Users size={26} className="mx-auto mb-2" aria-hidden="true" />
          Escolha uma etiqueta para ver o público.
        </div>
      ) : comErro ? (
        <div className="mt-3">
          <FalhaAoCarregar mensagem="Não foi possível contar o público." onTentarDeNovo={onTentarDeNovo} />
        </div>
      ) : publico ? (
        <div aria-live="polite" aria-busy={atualizando} className={`transition-opacity ${atualizando ? 'opacity-50' : ''}`}>
          <Contagem publico={publico} />
        </div>
      ) : (
        <div className="mt-3 space-y-3" aria-busy="true" aria-label="Contando o público">
          <div className="h-10 w-1/2 animate-pulse rounded bg-papel-3" />
          <div className="h-4 animate-pulse rounded bg-papel-3" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-papel-3" />
        </div>
      )}
    </div>
  )
}
