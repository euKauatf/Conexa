import { useNavigate } from 'react-router'
import { CircleCheck, List, Plus } from 'lucide-react'
import { rotuloTipoPergunta } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import type { EtiquetaOpcao, PerguntaCriadaInfo } from '../types'
import { PreviaPergunta } from './PreviaPergunta'

interface PerguntaCriadaProps {
  pergunta: PerguntaCriadaInfo
  etiquetas: EtiquetaOpcao[]
  onCriarOutra: () => void
}

export function PerguntaCriada({ pergunta, etiquetas, onCriarOutra }: PerguntaCriadaProps) {
  const navigate = useNavigate()
  const escolhidas = etiquetas.filter((e) => pergunta.idsEtiquetas.includes(e.idEtiqueta))

  return (
    <div role="status" className="entrar mx-auto max-w-xl">
      <div className="fita relative rounded-lg border border-borda bg-ficha px-8 pt-9 pb-7 shadow-papel">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-ok-fundo text-ok">
            <CircleCheck size={30} aria-hidden="true" />
          </span>
          <h2 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-aero-800 outline-none">
            Pergunta criada!
          </h2>
          <p className="mt-1 text-sm text-texto-suave">Ela já está no banco de perguntas e pode entrar em qualquer formulário.</p>
        </div>

        <div className="mt-6 rounded-lg border border-borda bg-campo/70 p-4">
          <p className="mb-3 text-xs font-semibold text-texto">{rotuloTipoPergunta[pergunta.tipo]}</p>
          <PreviaPergunta
            texto={pergunta.texto}
            tipo={pergunta.tipo}
            obrigatoria={pergunta.obrigatoria}
            opcoes={pergunta.opcoes}
            escala={pergunta.escala ?? { minimo: 1, maximo: 5, rotuloMinimo: '', rotuloMaximo: '' }}
          />
        </div>

        {escolhidas.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {escolhidas.map((e) => (
              <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/perguntas/lista', { state: { idDestaque: pergunta.idPergunta, rotulo: 'Nova' } })}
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
            Criar outra pergunta
          </button>
        </div>
      </div>
    </div>
  )
}
