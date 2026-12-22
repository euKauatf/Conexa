import { useNavigate } from 'react-router'
import { CircleCheck, List, Plus } from 'lucide-react'
import { rotuloSituacao, rotuloTipoEtiqueta, type Etiqueta } from '@/domain'
import type { OpcoesEtiqueta } from '../types'
import { EtiquetaVisual } from './EtiquetaVisual'
import { plural } from '@/shared/utils/texto'

interface EtiquetaCriadaProps {
  etiqueta: Etiqueta
  opcoes?: OpcoesEtiqueta
  onCriarOutra: () => void
}

export function EtiquetaCriada({ etiqueta, opcoes, onCriarOutra }: EtiquetaCriadaProps) {
  const navigate = useNavigate()
  const nomesDosCursos = (opcoes?.cursos ?? []).filter((c) => etiqueta.idsCursos.includes(c.idCurso)).map((c) => c.nome)

  const linhas = [
    ['Tipo', rotuloTipoEtiqueta[etiqueta.tipo]],
    ['Situações', etiqueta.situacoes.map((s) => rotuloSituacao[s]).join(', ')],
    ['Cursos', nomesDosCursos.length ? nomesDosCursos.join(', ') : 'Todos'],
    ['Períodos', etiqueta.periodosLetivos.length ? etiqueta.periodosLetivos.join(', ') : 'Todos'],
    ['Formulários', plural(etiqueta.idsFormularios.length, 'vinculado', 'vinculados')],
    ['Perguntas', plural(etiqueta.idsPerguntas.length, 'vinculada', 'vinculadas')],
  ]

  return (
    <div role="status" className="entrar mx-auto max-w-xl">
      <div className="fita relative rounded-lg border border-borda bg-ficha px-8 pt-9 pb-7 text-center shadow-papel">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-ok-fundo text-ok">
          <CircleCheck size={30} aria-hidden="true" />
        </span>
        <h2 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-aero-800 outline-none">
          Etiqueta criada!
        </h2>
        <p className="mt-1 text-sm text-texto-suave">Ela já está na lista e pode ser usada para montar disparos.</p>

        <div className="mt-6 flex justify-center">
          <EtiquetaVisual grande titulo={etiqueta.titulo} cor={etiqueta.cor} subtitulo={rotuloTipoEtiqueta[etiqueta.tipo]} />
        </div>
        {etiqueta.descricao && <p className="mt-3 text-sm text-texto-suave">{etiqueta.descricao}</p>}

        <dl className="mt-6 space-y-2 border-t border-dashed border-borda-forte pt-4 text-left text-sm">
          {linhas.map(([termo, valor]) => (
            <div key={termo} className="flex justify-between gap-4">
              <dt className="text-texto-suave">{termo}</dt>
              <dd className="text-right font-medium text-texto">{valor}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/etiquetas/lista', { state: { idDestaque: etiqueta.idEtiqueta, rotulo: 'Nova' } })}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700"
          >
            <List size={16} aria-hidden="true" />
            Ver na lista
          </button>
          <button
            type="button"
            onClick={onCriarOutra}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-borda-forte bg-campo px-4 py-2.5 text-sm font-semibold text-aero-800 transition-colors hover:border-aero-400"
          >
            <Plus size={16} aria-hidden="true" />
            Criar outra etiqueta
          </button>
        </div>
      </div>
    </div>
  )
}
