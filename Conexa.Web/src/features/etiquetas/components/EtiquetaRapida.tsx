import { useId, useState, type FormEvent } from 'react'
import { CircleAlert, LoaderCircle, Plus } from 'lucide-react'
import { rotuloSituacao, Situacao, TipoEtiqueta, type Etiqueta } from '@/domain'
import { Campo } from '@/shared/components/Campo'
import { classeEntrada } from '@/shared/components/estilos'
import { SeletorDeChips } from '@/shared/components/SeletorDeChips'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { useCriarEtiqueta } from '../hooks/useCriarEtiqueta'
import { RASCUNHO_ETIQUETA_VAZIO } from '../rascunho'
import type { ErrosEtiqueta, RascunhoEtiqueta } from '../types'
import { LIMITE_TITULO, validarEtiqueta } from '../validacao'
import { EtiquetaVisual } from './EtiquetaVisual'
import { SeletorDeCor } from './SeletorDeCor'

const OPCOES_SITUACAO = Object.values(Situacao).map((valor) => ({ valor, rotulo: rotuloSituacao[valor] }))

interface EtiquetaRapidaProps {
  tituloInicial: string
  onCriada: (etiqueta: Etiqueta) => void
}

export function EtiquetaRapida({ tituloInicial, onCriada }: EtiquetaRapidaProps) {
  const id = useId()
  const [rascunho, setRascunho] = useState<RascunhoEtiqueta>({
    ...RASCUNHO_ETIQUETA_VAZIO,
    titulo: tituloInicial.slice(0, LIMITE_TITULO),
    tipo: TipoEtiqueta.Generica,
    situacoes: Object.values(Situacao),
  })
  const [erros, setErros] = useState<ErrosEtiqueta>({})
  const [erroGeral, setErroGeral] = useState('')
  const criar = useCriarEtiqueta()

  function atualizar(mudanca: Partial<RascunhoEtiqueta>) {
    setRascunho((atual) => ({ ...atual, ...mudanca }))
    setErros({})
    setErroGeral('')
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    evento.stopPropagation()

    const validacao = validarEtiqueta(rascunho)
    if (!validacao.valido) {
      setErros(validacao.erros)
      return
    }

    try {
      onCriada(await criar.mutateAsync(validacao.dados))
    } catch (erro) {
      if (erro instanceof ErroDeCampo) setErros({ [erro.campo]: erro.message })
      else setErroGeral(erro instanceof ErroDeRegra ? erro.message : 'Não foi possível criar a etiqueta. Tente de novo.')
    }
  }

  return (
    <form noValidate onSubmit={enviar} className="space-y-5">
      <Campo id={`${id}-titulo`} rotulo="Título" obrigatorio erro={erros.titulo}>
        {(atributos) => (
          <input
            {...atributos}
            type="text"
            autoFocus
            value={rascunho.titulo}
            maxLength={LIMITE_TITULO}
            onChange={(e) => atualizar({ titulo: e.target.value })}
            placeholder="Ex.: Atuando na área"
            autoComplete="off"
            className={classeEntrada}
          />
        )}
      </Campo>

      <Campo id={`${id}-cor`} rotulo="Cor" obrigatorio grupo>
        {() => <SeletorDeCor valor={rascunho.cor} onChange={(cor) => atualizar({ cor })} />}
      </Campo>

      <Campo id={`${id}-situacoes`} rotulo="Situações dos egressos" obrigatorio grupo erro={erros.situacoes}>
        {() => (
          <SeletorDeChips
            opcoes={OPCOES_SITUACAO}
            selecionados={rascunho.situacoes}
            onChange={(situacoes) => atualizar({ situacoes })}
            invalido={Boolean(erros.situacoes)}
          />
        )}
      </Campo>

      <div className="space-y-2.5 border-t border-dashed border-borda-forte pt-4">
        <EtiquetaVisual titulo={rascunho.titulo.trim() || 'Título da etiqueta'} cor={rascunho.cor} />
        <p className="text-xs text-texto-suave">
          Ela nasce genérica e vale para todos os cursos e períodos. Para mudar isso depois, edite na seção Etiquetas.
        </p>
      </div>

      {erroGeral && (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
          <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {erroGeral}
        </p>
      )}

      <button
        type="submit"
        disabled={criar.isPending}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70"
      >
        {criar.isPending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
        {criar.isPending ? 'Criando…' : 'Criar e usar'}
      </button>
    </form>
  )
}
