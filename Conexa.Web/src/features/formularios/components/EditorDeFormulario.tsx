import { useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { CircleAlert, Clock, ListChecks, LoaderCircle, RotateCcw, type LucideIcon } from 'lucide-react'
import { StatusFormulario } from '@/domain'
import { SeletorDeEtiquetas } from '@/features/etiquetas/components/SeletorDeEtiquetas'
import { FormularioDePergunta } from '@/features/perguntas/components/FormularioDePergunta'
import { useCriarPergunta } from '@/features/perguntas/hooks/useCriarPergunta'
import { RASCUNHO_PERGUNTA_VAZIO } from '@/features/perguntas/rascunho'
import { Campo } from '@/shared/components/Campo'
import { ConfirmarDescarte } from '@/shared/components/ConfirmarDescarte'
import { Dialogo } from '@/shared/components/Dialogo'
import { EditorTextoRico } from '@/shared/components/EditorTextoRico'
import { classeEntrada } from '@/shared/components/estilos'
import { ConfirmarSaida } from '@/shared/components/ConfirmarSaida'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { iguais, semChave } from '@/shared/utils/objeto'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { minutosEstimados } from '../regras'
import type { ErrosFormulario, NovoFormulario, PerguntaDisponivel, RascunhoFormulario } from '../types'
import { LIMITE_DESCRICAO, LIMITE_PERGUNTAS, LIMITE_TITULO, validarFormulario } from '../validacao'
import { BancoDePerguntas } from './BancoDePerguntas'
import { PerguntasDoFormulario } from './PerguntasDoFormulario'
import { PreviaFormulario } from './PreviaFormulario'

const ORDEM_DOS_CAMPOS: (keyof ErrosFormulario)[] = ['titulo', 'descricao', 'perguntas']

export interface AcaoDeSalvar {
  status: StatusFormulario
  rotulo: string
  rotuloPendente: string
  icone: LucideIcon
}

interface EditorDeFormularioProps {
  inicial: RascunhoFormulario
  acoes: AcaoDeSalvar[]
  rotuloLimpar: string
  perguntasTravadas?: boolean
  aviso?: ReactNode
  onSalvar: (dados: NovoFormulario) => Promise<unknown>
}

export function EditorDeFormulario({ inicial, acoes, rotuloLimpar, perguntasTravadas = false, aviso, onSalvar }: EditorDeFormularioProps) {
  const [rascunho, setRascunho] = useState(inicial)
  const [statusTentado, setStatusTentado] = useState<StatusFormulario | null>(null)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosFormulario>({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [confirmandoLimpeza, setConfirmandoLimpeza] = useState(false)
  const [textoNovaPergunta, setTextoNovaPergunta] = useState<string | null>(null)
  const [perguntaAlterada, setPerguntaAlterada] = useState(false)
  const [confirmandoDescarte, setConfirmandoDescarte] = useState(false)

  const opcoes = useOpcoesFormulario()
  const criarPergunta = useCriarPergunta()
  const alterado = !iguais(rascunho, inicial) || perguntaAlterada

  const validacao = statusTentado === null ? null : validarFormulario(rascunho, statusTentado)
  const erros: ErrosFormulario = {
    ...(validacao && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  const etiquetas = opcoes.data?.etiquetas ?? []
  const banco = opcoes.data?.perguntas ?? []
  const porId = new Map(banco.map((p) => [p.idPergunta, p]))
  const escolhidas = rascunho.idsPerguntas.map((id) => porId.get(id)).filter((p): p is PerguntaDisponivel => Boolean(p))
  const disponiveis = banco.filter((p) => p.ativa && !rascunho.idsPerguntas.includes(p.idPergunta))
  const perguntasPendentes = opcoes.isFetching ? rascunho.idsPerguntas.length - escolhidas.length : 0
  const quantidadeDePerguntas = escolhidas.length + perguntasPendentes
  const podeSerRascunho = acoes.some((a) => a.status === StatusFormulario.Rascunho)
  const obrigatorias = escolhidas.filter((p) => p.obrigatoria).length

  function atualizar<K extends keyof RascunhoFormulario>(campo: K, valor: RascunhoFormulario[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    const chave = campo === 'idsPerguntas' ? 'perguntas' : campo
    setErrosDoServidor((atuais) => semChave(atuais, chave as keyof ErrosFormulario))
  }

  function adicionar(idPergunta: number) {
    if (rascunho.idsPerguntas.includes(idPergunta)) return
    atualizar('idsPerguntas', [...rascunho.idsPerguntas, idPergunta])
  }

  function adicionarDaJanela(idPergunta: number) {
    adicionar(idPergunta)
    setTextoNovaPergunta(null)
  }

  function fecharJanela() {
    if (perguntaAlterada) setConfirmandoDescarte(true)
    else setTextoNovaPergunta(null)
  }

  function descartarPergunta() {
    setConfirmandoDescarte(false)
    setTextoNovaPergunta(null)
  }

  function mover(indice: number, destino: number) {
    const lista = [...rascunho.idsPerguntas]
    const [item] = lista.splice(indice, 1)
    lista.splice(destino, 0, item)
    atualizar('idsPerguntas', lista)
  }

  function remover(idPergunta: number) {
    atualizar(
      'idsPerguntas',
      rascunho.idsPerguntas.filter((id) => id !== idPergunta),
    )
  }

  function focarPrimeiroErro(errosAtuais: ErrosFormulario) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(campo)?.focus()
  }

  function limpar() {
    setRascunho(inicial)
    setStatusTentado(null)
    setErrosDoServidor({})
    setErroGeral('')
    setConfirmandoLimpeza(false)
  }

  function ignorarEnter(evento: KeyboardEvent<HTMLFormElement>) {
    const alvo = evento.target
    if (evento.key === 'Enter' && alvo instanceof HTMLInputElement && evento.currentTarget.contains(alvo)) evento.preventDefault()
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const botao = (evento.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const status = acoes.find((a) => String(a.status) === botao?.value)?.status ?? acoes[0].status
    setStatusTentado(status)
    setErroGeral('')

    const resultado = validarFormulario(rascunho, status)
    if (!resultado.valido) {
      focarPrimeiroErro(resultado.erros)
      return
    }

    setSalvando(true)
    try {
      await onSalvar({ ...resultado.dados, status })
    } catch (erro) {
      if (erro instanceof ErroDeCampo) {
        const novos = { [erro.campo]: erro.message }
        setErrosDoServidor(novos)
        focarPrimeiroErro(novos)
      } else {
        setErroGeral(erro instanceof ErroDeRegra ? erro.message : 'Não foi possível salvar o formulário. Tente de novo.')
      }
    } finally {
      setSalvando(false)
    }
  }

  const botaoLimpar = (
    <button
      type="button"
      onClick={() => (alterado ? setConfirmandoLimpeza(true) : limpar())}
      disabled={salvando}
      aria-label={rotuloLimpar}
      title={rotuloLimpar}
      className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-borda-forte bg-campo text-texto-suave transition-colors hover:text-aero-800 disabled:opacity-50"
    >
      <RotateCcw size={16} aria-hidden="true" />
    </button>
  )

  return (
    <>
    {erroGeral && (
      <p role="alert" className="flex items-center gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
        <CircleAlert size={18} aria-hidden="true" />
        {erroGeral}
      </p>
    )}

    <form noValidate onSubmit={enviar} onKeyDown={ignorarEnter} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-5">
        {aviso}
        <SecaoFormulario numero={1} titulo="Identificação" descricao="Como o formulário aparece para o egresso.">
          <Campo
            id="titulo"
            rotulo="Título"
            obrigatorio
            erro={erros.titulo}
            extra={
              <span className="text-xs font-normal text-texto-suave tabular-nums">
                {rascunho.titulo.length}/{LIMITE_TITULO}
              </span>
            }
          >
            {(atributos) => (
              <input
                {...atributos}
                type="text"
                value={rascunho.titulo}
                maxLength={LIMITE_TITULO}
                onChange={(e) => atualizar('titulo', e.target.value)}
                placeholder="Ex.: Empregabilidade dos formados 2026"
                className={classeEntrada}
              />
            )}
          </Campo>

          <Campo
            id="descricao"
            rotulo="Texto de abertura"
            erro={erros.descricao}
            ajuda="Aparece antes da primeira pergunta. Conte o objetivo e quanto tempo leva."
            extra={
              <span className="text-xs font-normal text-texto-suave tabular-nums">
                {rascunho.descricao.length}/{LIMITE_DESCRICAO}
              </span>
            }
          >
            {(atributos) => (
              <EditorTextoRico
                atributos={atributos}
                valor={rascunho.descricao}
                onChange={(descricao) => atualizar('descricao', descricao)}
                maxLength={LIMITE_DESCRICAO}
                linhas={3}
                placeholder="Ex.: Queremos saber como está sua **carreira** depois da UGB. Leva cerca de 3 minutos."
              />
            )}
          </Campo>

          <Campo id="etiquetas" rotulo="Etiquetas" ajuda="Os temas do formulário. As perguntas com as mesmas etiquetas aparecem como sugeridas.">
            {(atributos) => (
              <SeletorDeEtiquetas
                atributos={atributos}
                etiquetas={etiquetas}
                carregando={opcoes.isPending}
                selecionadas={rascunho.idsEtiquetas}
                onChange={(ids) => atualizar('idsEtiquetas', ids)}
              />
            )}
          </Campo>
        </SecaoFormulario>

        <SecaoFormulario
          numero={2}
          titulo="Perguntas"
          descricao={
            perguntasTravadas
              ? 'A lista e a ordem ficam como foram enviadas aos egressos.'
              : 'Escolha no banco e arrume a ordem. Se a pergunta não existir, dá para criar aqui mesmo.'
          }
        >
          <div className={`grid gap-5 ${perguntasTravadas ? '' : '2xl:grid-cols-2'}`}>
            <Campo
              id="perguntas"
              rotulo="No formulário"
              obrigatorio
              grupo
              erro={erros.perguntas}
              ajuda={podeSerRascunho && quantidadeDePerguntas === 0 ? 'Só é obrigatório para publicar. O rascunho pode ficar sem perguntas.' : undefined}
              extra={
                <span className="text-xs font-normal text-texto-suave tabular-nums">
                  {quantidadeDePerguntas}/{LIMITE_PERGUNTAS}
                </span>
              }
            >
              {() => (
                <PerguntasDoFormulario
                  perguntas={escolhidas}
                  pendentes={perguntasPendentes}
                  invalido={Boolean(erros.perguntas)}
                  onMover={mover}
                  onRemover={remover}
                  travado={perguntasTravadas}
                />
              )}
            </Campo>

            {!perguntasTravadas && (
              <div>
                <p className="mb-2 text-sm font-medium text-aero-800">Banco de perguntas</p>
                <BancoDePerguntas
                  perguntas={disponiveis}
                  perguntasDoFormulario={escolhidas}
                  etiquetas={etiquetas}
                  idsEtiquetasDoFormulario={rascunho.idsEtiquetas}
                  carregando={opcoes.isPending}
                  erro={opcoes.isError}
                  onTentarDeNovo={() => opcoes.refetch()}
                  onAdicionar={adicionar}
                  onCriar={setTextoNovaPergunta}
                />
              </div>
            )}
          </div>
        </SecaoFormulario>
      </div>

      <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 3 } as CSSProperties}>
        <div className="fita rounded-lg border border-borda bg-ficha shadow-papel">
          <p className="px-5 pt-5 text-xs font-semibold text-texto">Como o egresso vai ver</p>
          <div className="max-h-[36vh] overflow-y-auto px-5 pt-4 pb-5">
            <PreviaFormulario titulo={rascunho.titulo} descricao={rascunho.descricao} perguntas={escolhidas} />
          </div>

          <dl className="grid grid-cols-2 gap-3 border-t border-dashed border-borda-forte px-5 py-4 text-sm">
            <div className="flex items-center gap-2">
              <ListChecks size={16} className="text-texto-suave" aria-hidden="true" />
              <div>
                <dt className="sr-only">Perguntas</dt>
                <dd>
                  <span className="font-semibold text-aero-800">{quantidadeDePerguntas}</span>{' '}
                  <span className="text-texto-suave">{quantidadeDePerguntas === 1 ? 'pergunta' : 'perguntas'}</span>
                  {obrigatorias > 0 && <span className="block text-xs text-texto-suave">{obrigatorias} obrigatória{obrigatorias > 1 && 's'}</span>}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-texto-suave" aria-hidden="true" />
              <div>
                <dt className="sr-only">Tempo estimado</dt>
                <dd>
                  <span className="font-semibold text-aero-800">{escolhidas.length ? `~${minutosEstimados(escolhidas)} min` : '—'}</span>
                  <span className="block text-xs text-texto-suave">para responder</span>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {quantidadeDeErros > 0 && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
            <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {quantidadeDeErros === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${quantidadeDeErros} campos.`}
          </p>
        )}

        <div className="space-y-2">
          {acoes.map((acao, indice) => {
            const Icone = acao.icone
            const pendente = salvando && statusTentado === acao.status
            const principal = indice === 0
            const ultima = indice === acoes.length - 1
            return (
              <div key={acao.status} className="flex gap-2">
                <button
                  type="submit"
                  value={acao.status}
                  disabled={salvando}
                  className={
                    principal
                      ? 'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-aero-800 px-4 py-2.5 text-sm font-semibold text-sobre-cor shadow-cartao transition-colors hover:bg-aero-700 disabled:cursor-wait disabled:opacity-70'
                      : 'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-borda-forte bg-campo px-4 py-2.5 text-sm font-semibold text-aero-800 transition-colors hover:border-aero-400 disabled:cursor-wait disabled:opacity-70'
                  }
                >
                  {pendente ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <Icone size={16} aria-hidden="true" />}
                  {pendente ? acao.rotuloPendente : acao.rotulo}
                </button>
                {ultima && botaoLimpar}
              </div>
            )
          })}
        </div>
      </aside>
    </form>

    <Dialogo
      aberto={textoNovaPergunta !== null}
      titulo="Nova pergunta"
      descricao="Ela entra no banco e já vai para o fim deste formulário."
      onFechar={fecharJanela}
    >
      <FormularioDePergunta
        inicial={{ ...RASCUNHO_PERGUNTA_VAZIO, texto: textoNovaPergunta ?? '' }}
        onSalvar={async (dados) => adicionarDaJanela((await criarPergunta.mutateAsync(dados)).idPergunta)}
        onUsarExistente={adicionarDaJanela}
        onAlteracao={setPerguntaAlterada}
      />
    </Dialogo>

    <ConfirmarDescarte
      aberto={confirmandoDescarte}
      titulo="Fechar sem salvar?"
      rotuloDescartar="Descartar pergunta"
      onContinuar={() => setConfirmandoDescarte(false)}
      onDescartar={descartarPergunta}
    />
    <ConfirmarDescarte
      aberto={confirmandoLimpeza}
      titulo={`${rotuloLimpar}?`}
      rotuloDescartar={rotuloLimpar}
      onContinuar={() => setConfirmandoLimpeza(false)}
      onDescartar={limpar}
    />
    <ConfirmarSaida ativo={alterado && !salvando} />
    </>
  )
}
