import type { CSSProperties } from 'react'
import { CircleAlert } from 'lucide-react'
import { corDaDivisoria } from '@/app/layout/useAbaAtiva'
import { TipoPergunta } from '@/domain'
import { TextoRico } from '@/shared/components/TextoRico'
import type { PerguntaParaResponder, RespostaDoEgresso } from '../types'
import { LIMITE_TEXTO_LIVRE } from '../validacao'

interface CampoDeRespostaProps {
  pergunta: PerguntaParaResponder
  numero: number
  resposta?: RespostaDoEgresso
  erro?: string
  onChange: (resposta: RespostaDoEgresso | undefined) => void
}

const classeOpcao =
  'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-borda-forte bg-campo px-3.5 py-3 text-[1.05rem] leading-snug text-texto sm:min-h-11 sm:py-2.5 sm:text-[0.95rem] transition-colors hover:border-aero-400 hover:bg-aero-50 has-checked:border-aero-700 has-checked:bg-aero-50 has-checked:shadow-[inset_3px_0_0_var(--color-aero-700)] has-focus-visible:outline-2 has-focus-visible:outline-div-6'

function Enunciado({ pergunta, numero }: Pick<CampoDeRespostaProps, 'pergunta' | 'numero'>) {
  return (
    <span className="flex items-start gap-3">
      <span
        className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-(--cor-pergunta) font-mono text-xs font-semibold text-tinta"
        aria-hidden="true"
      >
        {numero}
      </span>
      <span className="block min-w-0 text-[1.15rem] leading-snug font-semibold text-aero-800 sm:text-[1.02rem]">
        <span className="sr-only">Pergunta {numero}: </span>
        <TextoRico texto={pergunta.texto} />
        {pergunta.obrigatoria && (
          <span className="text-perigo" aria-hidden="true">
            {'\u2060\u00a0*'}
          </span>
        )}
        {pergunta.obrigatoria && <span className="sr-only"> (obrigatória)</span>}
      </span>
    </span>
  )
}

function Opcoes({ pergunta, resposta, onChange }: CampoDeRespostaProps) {
  const multipla = pergunta.tipo === TipoPergunta.MultiplaEscolha
  const marcados = resposta?.indicesOpcoes ?? []

  function alternar(indice: number) {
    const proximos = multipla
      ? marcados.includes(indice)
        ? marcados.filter((i) => i !== indice)
        : [...marcados, indice].sort((a, b) => a - b)
      : [indice]
    onChange(proximos.length ? { idPergunta: pergunta.idPergunta, indicesOpcoes: proximos } : undefined)
  }

  return (
    <div className="space-y-2">
      {pergunta.opcoes.map((opcao, indice) => (
        <label key={indice} className={classeOpcao}>
          <input
            type={multipla ? 'checkbox' : 'radio'}
            name={`pergunta-${pergunta.idPergunta}`}
            checked={marcados.includes(indice)}
            onChange={() => alternar(indice)}
            className="size-[1.1rem] shrink-0 cursor-pointer accent-aero-700"
          />
          {opcao}
        </label>
      ))}
      {multipla && <p className="text-sm text-texto-suave sm:text-xs">Pode marcar mais de uma.</p>}
      {!multipla && !pergunta.obrigatoria && marcados.length > 0 && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="cursor-pointer py-1 text-[0.95rem] font-medium sm:text-sm text-aero-600 underline underline-offset-2 hover:text-aero-800"
        >
          Limpar seleção
        </button>
      )}
    </div>
  )
}

function Nota({ pergunta, resposta, onChange }: CampoDeRespostaProps) {
  const escala = pergunta.escala ?? { minimo: 1, maximo: 5, rotuloMinimo: '', rotuloMaximo: '' }
  const notas = Array.from({ length: escala.maximo - escala.minimo + 1 }, (_, i) => escala.minimo + i)

  function rotulo(nota: number) {
    if (nota === escala.minimo && escala.rotuloMinimo) return `${nota}, ${escala.rotuloMinimo}`
    if (nota === escala.maximo && escala.rotuloMaximo) return `${nota}, ${escala.rotuloMaximo}`
    return String(nota)
  }

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(2.6rem,1fr))] gap-1.5">
        {notas.map((nota) => (
          <label key={nota} className="cursor-pointer">
            <input
              type="radio"
              name={`pergunta-${pergunta.idPergunta}`}
              checked={resposta?.valorNumero === nota}
              onChange={() => onChange({ idPergunta: pergunta.idPergunta, valorNumero: nota })}
              aria-label={rotulo(nota)}
              className="peer sr-only"
            />
            <span className="grid h-12 place-items-center rounded-lg border border-borda-forte bg-campo font-mono text-lg font-semibold sm:h-11 sm:text-base text-aero-800 tabular-nums transition-colors peer-checked:border-aero-800 peer-checked:bg-aero-800 peer-checked:text-sobre-cor peer-focus-visible:outline-2 peer-focus-visible:outline-div-6 hover:border-aero-400 hover:bg-aero-50 peer-checked:hover:bg-aero-800">
              {nota}
            </span>
          </label>
        ))}
      </div>
      {(escala.rotuloMinimo || escala.rotuloMaximo) && (
        <div className="mt-2 flex justify-between gap-4 text-sm text-texto-suave sm:text-xs" aria-hidden="true">
          <span>{escala.rotuloMinimo}</span>
          <span className="text-right">{escala.rotuloMaximo}</span>
        </div>
      )}
    </div>
  )
}

function SimNao({ pergunta, resposta, onChange }: CampoDeRespostaProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:max-w-xs">
      {[
        { valor: true, rotulo: 'Sim' },
        { valor: false, rotulo: 'Não' },
      ].map(({ valor, rotulo }) => (
        <label key={rotulo} className={`${classeOpcao} justify-center`}>
          <input
            type="radio"
            name={`pergunta-${pergunta.idPergunta}`}
            checked={resposta?.valorBooleano === valor}
            onChange={() => onChange({ idPergunta: pergunta.idPergunta, valorBooleano: valor })}
            className="size-[1.1rem] shrink-0 cursor-pointer accent-aero-700"
          />
          {rotulo}
        </label>
      ))}
    </div>
  )
}

function TextoLivre({ pergunta, resposta, onChange, erro }: CampoDeRespostaProps) {
  const texto = resposta?.valorTexto ?? ''
  const id = `resposta-${pergunta.idPergunta}`
  return (
    <div>
      <textarea
        id={id}
        rows={4}
        value={texto}
        maxLength={LIMITE_TEXTO_LIVRE}
        onChange={(e) => onChange(e.target.value ? { idPergunta: pergunta.idPergunta, valorTexto: e.target.value } : undefined)}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `erro-${pergunta.idPergunta}` : undefined}
        placeholder="Sua resposta"
        className="block w-full resize-y rounded-lg border border-borda-forte bg-campo px-3.5 py-3 text-base text-texto outline-none sm:text-[0.95rem] placeholder:text-texto-suave/70 focus:border-aero-500 focus:ring-2 focus:ring-aero-100 aria-invalid:border-perigo"
      />
      <p className="mt-1 text-right font-mono text-xs text-texto-suave sm:text-mini" aria-hidden="true">
        {texto.length}/{LIMITE_TEXTO_LIVRE}
      </p>
    </div>
  )
}

export function CampoDeResposta(props: CampoDeRespostaProps) {
  const { pergunta, numero, erro } = props
  const idErro = `erro-${pergunta.idPergunta}`
  const estilo = { '--ordem': numero, '--cor-pergunta': erro ? 'var(--color-perigo-fundo)' : corDaDivisoria(numero - 1) } as CSSProperties
  const classeCartao = `entrar papel relative overflow-hidden rounded-xl border py-5 pr-3.5 pl-5 shadow-cartao transition-colors sm:pr-6 sm:pl-6 ${
    erro ? 'border-perigo/50' : 'border-borda'
  }`
  const barra = (
    <span className={`absolute inset-y-0 left-0 w-1.5 ${erro ? 'bg-perigo' : 'bg-(--cor-pergunta)'}`} aria-hidden="true" />
  )
  const mensagemDeErro = erro && (
    <p id={idErro} className="mt-3 flex items-center gap-1.5 text-[0.95rem] text-perigo sm:pl-10 sm:text-sm">
      <CircleAlert size={15} className="shrink-0" aria-hidden="true" />
      {erro}
    </p>
  )

  if (pergunta.tipo === TipoPergunta.TextoLivre) {
    return (
      <div id={`pergunta-${pergunta.idPergunta}`} className={classeCartao} style={estilo}>
        {barra}
        <label htmlFor={`resposta-${pergunta.idPergunta}`} className="mb-4 block">
          <Enunciado pergunta={pergunta} numero={numero} />
        </label>
        <div className="sm:pl-10">
          <TextoLivre {...props} />
        </div>
        {mensagemDeErro}
      </div>
    )
  }

  return (
    <fieldset
      id={`pergunta-${pergunta.idPergunta}`}
      className={`min-w-0 ${classeCartao}`}
      style={estilo}
      aria-describedby={erro ? idErro : undefined}
      aria-invalid={erro ? true : undefined}
    >
      {barra}
      <legend className="float-left mb-4 w-full">
        <Enunciado pergunta={pergunta} numero={numero} />
      </legend>
      <div className="clear-both sm:pl-10">
        {pergunta.tipo === TipoPergunta.Nota ? <Nota {...props} /> : pergunta.tipo === TipoPergunta.SimNao ? <SimNao {...props} /> : <Opcoes {...props} />}
      </div>
      {mensagemDeErro}
    </fieldset>
  )
}
