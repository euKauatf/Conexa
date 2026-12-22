import { useNavigate } from 'react-router'
import { CircleCheck, FilePen, List, Plus } from 'lucide-react'
import { StatusFormulario } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { esquecerFiltroFormularios } from '../hooks/useFiltroFormularios'
import type { EtiquetaOpcao, FormularioCriadoInfo } from '../types'

interface FormularioCriadoProps {
  formulario: FormularioCriadoInfo
  etiquetas: EtiquetaOpcao[]
  onCriarOutro: () => void
}

export function FormularioCriado({ formulario, etiquetas, onCriarOutro }: FormularioCriadoProps) {
  const navigate = useNavigate()
  const publicado = formulario.status === StatusFormulario.Publicado
  const escolhidas = etiquetas.filter((e) => formulario.idsEtiquetas.includes(e.idEtiqueta))
  const quantidade = formulario.idsPerguntas.length

  function verNaLista() {
    esquecerFiltroFormularios()
    navigate('/formularios/lista', { state: { idDestaque: formulario.idFormulario, rotulo: 'Novo' } })
  }

  return (
    <div role="status" className="entrar mx-auto max-w-xl">
      <div className="fita relative rounded-lg border border-borda bg-ficha px-8 pt-9 pb-7 text-center shadow-papel">
        <span className={`mx-auto grid size-14 place-items-center rounded-full ${publicado ? 'bg-ok-fundo text-ok' : 'bg-pasta-100 text-pasta-700'}`}>
          {publicado ? <CircleCheck size={30} aria-hidden="true" /> : <FilePen size={28} aria-hidden="true" />}
        </span>
        <h2 ref={(el) => el?.focus()} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight text-aero-800 outline-none">
          {publicado ? 'Formulário publicado!' : 'Rascunho salvo!'}
        </h2>
        <p className="mt-1 text-sm text-texto-suave">
          {publicado
            ? 'Ele já pode ser usado num disparo para os egressos.'
            : 'Ele fica guardado e só pode ir num disparo depois de publicado.'}
        </p>

        <div className="mt-6 rounded-lg border border-borda bg-campo/70 px-4 py-4 text-left">
          <p className="font-semibold text-aero-800">{formulario.titulo}</p>
          <p className="mt-0.5 text-sm text-texto-suave">
            {quantidade} {quantidade === 1 ? 'pergunta' : 'perguntas'}
          </p>
          {escolhidas.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {escolhidas.map((e) => (
                <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={verNaLista}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700"
          >
            <List size={16} aria-hidden="true" />
            Ver na lista
          </button>
          <button
            type="button"
            onClick={onCriarOutro}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-borda-forte bg-campo px-4 py-2.5 text-sm font-semibold text-aero-800 transition-colors hover:border-aero-400"
          >
            <Plus size={16} aria-hidden="true" />
            Criar outro formulário
          </button>
        </div>
      </div>
    </div>
  )
}
