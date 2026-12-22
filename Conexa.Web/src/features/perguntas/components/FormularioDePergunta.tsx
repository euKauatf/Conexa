import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { CircleAlert, LoaderCircle, RotateCcw, Save } from 'lucide-react'
import { TipoPergunta } from '@/domain'
import { SeletorDeEtiquetas } from '@/features/etiquetas/components/SeletorDeEtiquetas'
import { Campo } from '@/shared/components/Campo'
import { EditorTextoRico } from '@/shared/components/EditorTextoRico'
import { Interruptor } from '@/shared/components/Interruptor'
import { ConfirmarSaida } from '@/shared/components/ConfirmarSaida'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { iguais, semChave } from '@/shared/utils/objeto'
import { ConfigEscala } from './ConfigEscala'
import { EditorDeOpcoes } from './EditorDeOpcoes'
import { PerguntasParecidas } from './PerguntasParecidas'
import { PreviaPergunta } from './PreviaPergunta'
import { SeletorTipoPergunta } from './SeletorTipoPergunta'
import { useOpcoesPergunta } from '../hooks/useOpcoesPergunta'
import { temOpcoes } from '../regras'
import { RASCUNHO_PERGUNTA_VAZIO } from '../rascunho'
import type { ErrosPergunta, NovaPergunta, RascunhoPergunta } from '../types'
import { LIMITE_TEXTO, validarPergunta } from '../validacao'

const ORDEM_DOS_CAMPOS: (keyof RascunhoPergunta)[] = ['texto', 'tipo', 'opcoes', 'escala']

const FOCO_DO_CAMPO: Partial<Record<keyof RascunhoPergunta, string>> = {
  opcoes: 'opcao-0',
  escala: 'escala-minimo',
}

interface FormularioDePerguntaProps {
  inicial?: RascunhoPergunta
  idPergunta?: number
  aviso?: ReactNode
  textoBotao?: string
  rotuloLimpar?: string
  onSalvar: (dados: NovaPergunta) => Promise<unknown>
  onUsarExistente?: (idPergunta: number) => void
  onAlteracao?: (alterado: boolean) => void
}

export function FormularioDePergunta({
  inicial = RASCUNHO_PERGUNTA_VAZIO,
  idPergunta,
  aviso,
  textoBotao = 'Salvar pergunta',
  rotuloLimpar = 'Limpar formulário',
  onSalvar,
  onUsarExistente,
  onAlteracao,
}: FormularioDePerguntaProps) {
  const [rascunho, setRascunho] = useState<RascunhoPergunta>(inicial)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosPergunta>({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)

  const alterado = !iguais(rascunho, inicial)

  useEffect(() => {
    onAlteracao?.(alterado)
    return () => onAlteracao?.(false)
  }, [alterado, onAlteracao])

  const opcoes = useOpcoesPergunta()
  const outrasPerguntas = (opcoes.data?.perguntas ?? []).filter((p) => p.idPergunta !== idPergunta)

  const validacao = validarPergunta(rascunho)
  const erros: ErrosPergunta = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  function atualizar<K extends keyof RascunhoPergunta>(campo: K, valor: RascunhoPergunta[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    setErrosDoServidor((atuais) => semChave(atuais, campo))
  }

  function focarPrimeiroErro(errosAtuais: ErrosPergunta) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(FOCO_DO_CAMPO[campo] ?? campo)?.focus()
  }

  function limpar() {
    setRascunho(inicial)
    setTentouEnviar(false)
    setErrosDoServidor({})
    setErroGeral('')
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setTentouEnviar(true)
    setErroGeral('')

    if (!validacao.valido) {
      focarPrimeiroErro(validacao.erros)
      return
    }

    setSalvando(true)
    try {
      await onSalvar(validacao.dados)
    } catch (erro) {
      if (erro instanceof ErroDeCampo) {
        const novos = { [erro.campo]: erro.message }
        setErrosDoServidor(novos)
        focarPrimeiroErro(novos)
      } else {
        setErroGeral(erro instanceof ErroDeRegra ? erro.message : 'Não foi possível salvar a pergunta. Tente de novo.')
      }
    } finally {
      setSalvando(false)
    }
  }

  return (
    <>
      {erroGeral && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          <CircleAlert size={18} aria-hidden="true" />
          {erroGeral}
        </p>
      )}

      <form noValidate onSubmit={enviar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-5">
          {aviso}
          <SecaoFormulario
            numero={1}
            titulo="Enunciado"
            descricao="O que o egresso vai ler."
            extra={
              <Interruptor
                rotulo="Resposta obrigatória"
                marcado={rascunho.obrigatoria}
                onChange={(obrigatoria) => atualizar('obrigatoria', obrigatoria)}
              />
            }
          >
            <Campo
              id="texto"
              rotulo="Texto da pergunta"
              obrigatorio
              erro={erros.texto}
              ajuda="Selecione um trecho e use os botões, ou Ctrl+B, Ctrl+I e Ctrl+U."
              extra={
                <span className="text-xs font-normal text-texto-suave tabular-nums">
                  {rascunho.texto.length}/{LIMITE_TEXTO}
                </span>
              }
            >
              {(atributos) => (
                <EditorTextoRico
                  atributos={atributos}
                  valor={rascunho.texto}
                  onChange={(texto) => atualizar('texto', texto)}
                  maxLength={LIMITE_TEXTO}
                  placeholder="Ex.: Você está **trabalhando na área** em que se formou?"
                />
              )}
            </Campo>

            <PerguntasParecidas texto={rascunho.texto} perguntas={outrasPerguntas} onUsar={onUsarExistente} />
          </SecaoFormulario>

          <SecaoFormulario numero={2} titulo="Resposta" descricao="Como o egresso vai responder.">
            <Campo id="tipo" rotulo="Tipo de resposta" obrigatorio grupo erro={erros.tipo}>
              {(atributos) => (
                <SeletorTipoPergunta valor={rascunho.tipo} onChange={(tipo) => atualizar('tipo', tipo)} atributos={atributos} />
              )}
            </Campo>

            {temOpcoes(rascunho.tipo) && (
              <Campo id="opcoes" rotulo="Opções" obrigatorio grupo erro={erros.opcoes} ajuda="Enter cria a próxima opção.">
                {() => (
                  <EditorDeOpcoes
                    opcoes={rascunho.opcoes}
                    onChange={(lista) => atualizar('opcoes', lista)}
                    multipla={rascunho.tipo === TipoPergunta.MultiplaEscolha}
                    invalido={Boolean(erros.opcoes)}
                  />
                )}
              </Campo>
            )}

            {rascunho.tipo === TipoPergunta.Nota && (
              <Campo id="escala" rotulo="Escala" obrigatorio grupo erro={erros.escala}>
                {() => <ConfigEscala escala={rascunho.escala} onChange={(escala) => atualizar('escala', escala)} />}
              </Campo>
            )}
          </SecaoFormulario>

          <SecaoFormulario
            numero={3}
            titulo="Etiquetas"
            descricao="Os temas da pergunta. Ajudam a achar a pergunta e a montar disparos."
          >
            <Campo id="etiquetas-da-pergunta" rotulo="Etiquetas da pergunta">
              {(atributos) => (
                <SeletorDeEtiquetas
                  atributos={atributos}
                  etiquetas={opcoes.data?.etiquetas ?? []}
                  carregando={opcoes.isPending}
                  selecionadas={rascunho.idsEtiquetas}
                  onChange={(ids) => atualizar('idsEtiquetas', ids)}
                />
              )}
            </Campo>
          </SecaoFormulario>
        </div>

        <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 4 } as CSSProperties}>
          <div className="fita rounded-lg border border-borda bg-ficha p-5 shadow-papel">
            <p className="mb-4 text-xs font-semibold text-texto">Como o egresso vai ver</p>
            <PreviaPergunta
              texto={rascunho.texto}
              tipo={rascunho.tipo}
              obrigatoria={rascunho.obrigatoria}
              opcoes={rascunho.opcoes}
              escala={rascunho.escala}
            />
          </div>

          {quantidadeDeErros > 0 && (
            <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
              <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {quantidadeDeErros === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${quantidadeDeErros} campos.`}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70"
            >
              {salvando ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
              {salvando ? 'Salvando…' : textoBotao}
            </button>
            <button
              type="button"
              onClick={limpar}
              disabled={salvando}
              aria-label={rotuloLimpar}
              title={rotuloLimpar}
              className="grid size-10 cursor-pointer place-items-center rounded-lg border border-borda-forte bg-campo text-texto-suave transition-colors hover:text-aero-800 disabled:opacity-50"
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>
        </aside>
      </form>

      {!onAlteracao && <ConfirmarSaida ativo={alterado && !salvando} />}
    </>
  )
}
