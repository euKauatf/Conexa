import { useEffect, useState, type FormEvent } from 'react'
import { CalendarClock, CircleAlert, Clock, ListChecks, LoaderCircle, Send } from 'lucide-react'
import { minutosEstimados } from '@/features/formularios/regras'
import { TextoRico } from '@/shared/components/TextoRico'
import { ErroDeRegra } from '@/shared/utils/erros'
import { plural } from '@/shared/utils/texto'
import { useEnviarRespostas } from '../hooks/useResponder'
import type { FormularioParaResponder, RascunhoRespostas, RespostaDoEgresso } from '../types'
import { estaRespondida, validarRespostas } from '../validacao'
import { CampoDeResposta } from './CampoDeResposta'

interface FormularioDeRespostaProps {
  codigo: string
  primeiroNome: string
  dataLimite: string
  formulario: FormularioParaResponder
  onEnviado: () => void
}

const formatoPrazo = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' })

function chaveDoRascunho(codigo: string) {
  return `conexa-respostas-${codigo}`
}

function lerRascunho(codigo: string): RascunhoRespostas {
  try {
    return JSON.parse(sessionStorage.getItem(chaveDoRascunho(codigo)) ?? '{}') as RascunhoRespostas
  } catch {
    return {}
  }
}

function guardarRascunho(codigo: string, rascunho: RascunhoRespostas | null) {
  try {
    if (rascunho) sessionStorage.setItem(chaveDoRascunho(codigo), JSON.stringify(rascunho))
    else sessionStorage.removeItem(chaveDoRascunho(codigo))
  } catch {
    return
  }
}

export function FormularioDeResposta({ codigo, primeiroNome, dataLimite, formulario, onEnviado }: FormularioDeRespostaProps) {
  const [rascunho, setRascunho] = useState<RascunhoRespostas>(() => lerRascunho(codigo))
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const enviar = useEnviarRespostas(codigo)

  const { perguntas } = formulario
  const validacao = validarRespostas(perguntas, rascunho)
  const erros = tentouEnviar && !validacao.valido ? validacao.erros : {}
  const quantidadeDeErros = Object.keys(erros).length
  const respondidas = perguntas.filter((p) => estaRespondida(p, rascunho[p.idPergunta])).length
  const progresso = perguntas.length ? Math.round((respondidas / perguntas.length) * 100) : 0
  const temObrigatoria = perguntas.some((p) => p.obrigatoria)

  useEffect(() => {
    guardarRascunho(codigo, rascunho)
  }, [codigo, rascunho])

  function responder(idPergunta: number, resposta: RespostaDoEgresso | undefined) {
    setRascunho((atual) => {
      const proximo = { ...atual }
      if (resposta) proximo[idPergunta] = resposta
      else delete proximo[idPergunta]
      return proximo
    })
  }

  function focarPergunta(idPergunta: number) {
    const cartao = document.getElementById(`pergunta-${idPergunta}`)
    cartao?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    cartao?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true })
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    setTentouEnviar(true)

    if (!validacao.valido) {
      const primeira = perguntas.find((p) => validacao.erros[p.idPergunta])
      if (primeira) focarPergunta(primeira.idPergunta)
      return
    }

    enviar.mutate(validacao.respostas, {
      onSuccess: () => {
        guardarRascunho(codigo, null)
        onEnviado()
      },
    })
  }

  return (
    <form noValidate onSubmit={aoEnviar} className="space-y-5">
      <header>
        <span className="rotulo">Olá, {primeiroNome}!</span>
        <h1 className="mt-3 text-[1.8rem] leading-tight sm:text-[1.65rem] font-semibold tracking-tight text-aero-800">{formulario.titulo}</h1>
        {formulario.descricao && (
          <p className="mt-2 max-w-prose text-[1.05rem] leading-relaxed text-texto sm:text-[0.95rem]">
            <TextoRico texto={formulario.descricao} />
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-2 text-sm text-aero-700 sm:text-xs">
          <li className="inline-flex items-center gap-1.5 rounded-md border border-borda bg-papel px-2.5 py-1.5">
            <ListChecks size={14} aria-hidden="true" />
            {plural(perguntas.length, 'pergunta', 'perguntas')}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-md border border-borda bg-papel px-2.5 py-1.5">
            <Clock size={14} aria-hidden="true" />
            Cerca de {minutosEstimados(perguntas)} min
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-md border border-pasta-300 bg-pasta-50 px-2.5 py-1.5 text-pasta-700">
            <CalendarClock size={14} aria-hidden="true" />
            Responda até {formatoPrazo.format(new Date(dataLimite))}
          </li>
        </ul>
        {temObrigatoria && (
          <p className="mt-3 text-sm text-texto-suave sm:text-xs">
            <span className="font-semibold text-perigo" aria-hidden="true">
              *
            </span>{' '}
            indica pergunta obrigatória
          </p>
        )}
      </header>

      <div className="sticky top-0 z-10 -mx-1 rounded-lg border border-borda bg-papel/95 px-3 py-2 shadow-cartao backdrop-blur-sm">
        <div className="flex items-center gap-3 font-mono text-xs tracking-[0.08em] sm:text-mini text-texto-suave uppercase">
          <span className="hidden sm:inline">Progresso</span>
          <div
            role="progressbar"
            aria-label="Perguntas respondidas"
            aria-valuemin={0}
            aria-valuemax={perguntas.length}
            aria-valuenow={respondidas}
            className="h-2 flex-1 overflow-hidden rounded-full bg-papel-3"
          >
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-div-6),var(--color-div-5),var(--color-div-4))] transition-[width] duration-300"
              style={{ width: `${progresso}%` }}
            />
          </div>
          <span className="tabular-nums">
            {respondidas} de {perguntas.length}
          </span>
        </div>
      </div>

      {perguntas.map((pergunta, indice) => (
        <CampoDeResposta
          key={pergunta.idPergunta}
          pergunta={pergunta}
          numero={indice + 1}
          resposta={rascunho[pergunta.idPergunta]}
          erro={erros[pergunta.idPergunta]}
          onChange={(resposta) => responder(pergunta.idPergunta, resposta)}
        />
      ))}

      <div className="space-y-3 border-t border-dashed border-borda-forte pt-5">
        {quantidadeDeErros > 0 && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-[0.95rem] text-perigo sm:text-sm">
            <CircleAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            {quantidadeDeErros === 1 ? 'Falta responder 1 pergunta obrigatória.' : `Faltam responder ${quantidadeDeErros} perguntas obrigatórias.`}
          </p>
        )}
        {enviar.isError && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-[0.95rem] text-perigo sm:text-sm">
            <CircleAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            {enviar.error instanceof ErroDeRegra
              ? enviar.error.message
              : 'Não foi possível enviar agora. Suas respostas continuam aqui: confira a internet e tente de novo.'}
          </p>
        )}

        <button
          type="submit"
          disabled={enviar.isPending}
          className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-7 text-base font-semibold sm:text-[0.95rem] text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          {enviar.isPending ? <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {enviar.isPending ? 'Enviando…' : 'Enviar respostas'}
        </button>

        <p className="text-sm leading-relaxed text-texto-suave sm:text-xs">
          Suas respostas são usadas só pela UGB, para acompanhar a trajetória de quem passou por aqui e melhorar os cursos. Este link é pessoal: não compartilhe.
        </p>
      </div>
    </form>
  )
}
