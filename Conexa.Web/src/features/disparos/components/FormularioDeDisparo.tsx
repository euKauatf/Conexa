import { useState, type CSSProperties, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { CircleAlert, Send, Tags } from 'lucide-react'
import { SeletorDeEtiquetas } from '@/features/etiquetas/components/SeletorDeEtiquetas'
import { Campo } from '@/shared/components/Campo'
import { ConfirmarSaida } from '@/shared/components/ConfirmarSaida'
import { classeBotaoPrincipal, classeEntrada } from '@/shared/components/estilos'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { semChave } from '@/shared/utils/objeto'
import { useCriarDisparo } from '../hooks/useCriarDisparo'
import { useOpcoesDisparo } from '../hooks/useOpcoesDisparo'
import { usePublicoDoDisparo } from '../hooks/usePublicoDoDisparo'
import { criarRascunhoDisparo } from '../rascunho'
import type { DisparoCriadoInfo, ErrosDisparo, NovoDisparo, RascunhoDisparo } from '../types'
import { LIMITE_NOME, validarDisparo } from '../validacao'
import { ConfirmarDisparo } from './ConfirmarDisparo'
import { PainelDoPublico } from './PainelDoPublico'
import { SeletorDeFormulario } from './SeletorDeFormulario'
import { SeletorDePrazo } from './SeletorDePrazo'

const ORDEM_DOS_CAMPOS: (keyof ErrosDisparo)[] = ['nome', 'formulario', 'etiquetas', 'prazo']

const CAMPO_DO_ERRO: Record<keyof RascunhoDisparo, keyof ErrosDisparo> = {
  nome: 'nome',
  idFormulario: 'formulario',
  idsEtiquetas: 'etiquetas',
  prazo: 'prazo',
}

function focarPrimeiroErro(erros: ErrosDisparo) {
  const campo = ORDEM_DOS_CAMPOS.find((c) => erros[c])
  if (campo) document.getElementById(campo)?.focus()
}

interface FormularioDeDisparoProps {
  onCriado: (disparo: DisparoCriadoInfo) => void
}

export function FormularioDeDisparo({ onCriado }: FormularioDeDisparoProps) {
  const [rascunho, setRascunho] = useState(criarRascunhoDisparo)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosDisparo>({})
  const [erroGeral, setErroGeral] = useState('')
  const [paraConfirmar, setParaConfirmar] = useState<NovoDisparo | null>(null)

  const opcoes = useOpcoesDisparo()
  const publico = usePublicoDoDisparo(rascunho)
  const criar = useCriarDisparo()

  const formularios = opcoes.data?.formularios ?? []
  const etiquetas = opcoes.data?.etiquetas ?? []
  const formulario = formularios.find((f) => f.idFormulario === rascunho.idFormulario)
  const sugeridas = etiquetas.filter(
    (e) => formulario?.idsEtiquetas.includes(e.idEtiqueta) && !rascunho.idsEtiquetas.includes(e.idEtiqueta),
  )

  const temEtiqueta = rascunho.idsEtiquetas.length > 0
  const publicoPronto = publico.isSuccess && !publico.isFetching
  const publicoVazio = temEtiqueta && publicoPronto && publico.data.vaoReceber === 0

  const validacao = validarDisparo(rascunho)
  const erros: ErrosDisparo = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...(publicoVazio ? { etiquetas: 'Ninguém desse público receberia o formulário. Escolha outra etiqueta.' } : {}),
    ...errosDoServidor,
  }
  const alterado = rascunho.nome.trim() !== '' || rascunho.idFormulario !== undefined || temEtiqueta

  function atualizar<K extends keyof RascunhoDisparo>(campo: K, valor: RascunhoDisparo[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    setErrosDoServidor((atuais) => semChave(atuais, CAMPO_DO_ERRO[campo]))
  }

  function revisar(evento: FormEvent) {
    evento.preventDefault()
    setTentouEnviar(true)
    setErroGeral('')

    if (!validacao.valido) {
      focarPrimeiroErro(validacao.erros)
      return
    }
    if (publicoVazio) {
      focarPrimeiroErro({ etiquetas: erros.etiquetas })
      return
    }
    setParaConfirmar(validacao.dados)
  }

  async function confirmar() {
    if (!paraConfirmar) return
    setErroGeral('')
    try {
      onCriado(await criar.mutateAsync(paraConfirmar))
    } catch (erro) {
      if (erro instanceof ErroDeCampo) {
        const novos = { [erro.campo]: erro.message }
        flushSync(() => {
          setParaConfirmar(null)
          setErrosDoServidor(novos)
        })
        focarPrimeiroErro(novos)
      } else {
        setErroGeral(erro instanceof ErroDeRegra ? erro.message : 'Não foi possível fazer o disparo. Tente de novo.')
      }
    }
  }

  function fecharConfirmacao() {
    if (criar.isPending) return
    setParaConfirmar(null)
    setErroGeral('')
  }

  if (opcoes.isError) {
    return <FalhaAoCarregar mensagem="Não foi possível carregar os formulários e as etiquetas." onTentarDeNovo={() => opcoes.refetch()} />
  }

  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  return (
    <>
      <form noValidate onSubmit={revisar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <SecaoFormulario numero={1} titulo="O que enviar" descricao="Só aparecem formulários publicados.">
            <Campo
              id="nome"
              rotulo="Nome do disparo"
              obrigatorio
              erro={erros.nome}
              ajuda="Só o Marketing vê. Ajuda a separar uma rodada da outra nos resultados."
              extra={
                <span className="text-xs font-normal text-texto-suave tabular-nums">
                  {rascunho.nome.length}/{LIMITE_NOME}
                </span>
              }
            >
              {(atributos) => (
                <input
                  {...atributos}
                  type="text"
                  value={rascunho.nome}
                  maxLength={LIMITE_NOME}
                  onChange={(e) => atualizar('nome', e.target.value)}
                  placeholder="Ex.: Formados 2026 · 1ª rodada"
                  autoComplete="off"
                  className={classeEntrada}
                />
              )}
            </Campo>

            <Campo id="formulario" rotulo="Formulário" obrigatorio grupo erro={erros.formulario}>
              {() => (
                <SeletorDeFormulario
                  formularios={formularios}
                  selecionado={rascunho.idFormulario}
                  carregando={opcoes.isPending}
                  invalido={Boolean(erros.formulario)}
                  onChange={(id) => atualizar('idFormulario', id)}
                />
              )}
            </Campo>
          </SecaoFormulario>

          <SecaoFormulario
            numero={2}
            titulo="Para quem"
            descricao="Recebe quem se encaixa em pelo menos uma das etiquetas. Ninguém recebe duas vezes neste disparo."
          >
            <Campo id="etiquetas" rotulo="Etiquetas" obrigatorio erro={erros.etiquetas}>
              {(atributos) => (
                <div className="space-y-2.5">
                  {sugeridas.length > 0 && (
                    <button
                      type="button"
                      onClick={() => atualizar('idsEtiquetas', [...rascunho.idsEtiquetas, ...sugeridas.map((e) => e.idEtiqueta)])}
                      className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-aero-300 bg-aero-50 px-3 py-2 text-left text-sm text-aero-800 transition-colors hover:bg-aero-100"
                    >
                      <Tags size={15} className="shrink-0" aria-hidden="true" />
                      <span>
                        Usar do formulário: <strong className="font-semibold">{sugeridas.map((e) => e.titulo).join(', ')}</strong>
                      </span>
                    </button>
                  )}
                  <SeletorDeEtiquetas
                    atributos={atributos}
                    etiquetas={etiquetas}
                    carregando={opcoes.isPending}
                    selecionadas={rascunho.idsEtiquetas}
                    onChange={(ids) => atualizar('idsEtiquetas', ids)}
                  />
                </div>
              )}
            </Campo>
          </SecaoFormulario>

          <SecaoFormulario numero={3} titulo="Até quando" descricao="Depois do prazo, o link de resposta para de funcionar.">
            <Campo id="prazo" rotulo="Prazo para responder" obrigatorio erro={erros.prazo} ajuda="Vale até as 23h59 do dia escolhido.">
              {(atributos) => <SeletorDePrazo atributos={atributos} valor={rascunho.prazo} onChange={(prazo) => atualizar('prazo', prazo)} />}
            </Campo>
          </SecaoFormulario>
        </div>

        <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 3 } as CSSProperties}>
          <PainelDoPublico
            temEtiqueta={temEtiqueta}
            publico={publico.data}
            atualizando={publico.isPlaceholderData}
            comErro={publico.isError}
            onTentarDeNovo={() => publico.refetch()}
          />

          {quantidadeDeErros > 0 && (
            <p role="alert" className="flex items-start gap-2 rounded-lg bg-perigo-fundo px-3 py-2.5 text-sm text-perigo">
              <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {quantidadeDeErros === 1 ? 'Falta corrigir 1 campo.' : `Faltam corrigir ${quantidadeDeErros} campos.`}
            </p>
          )}

          <button
            type="submit"
            disabled={opcoes.isPending || (temEtiqueta && !publicoPronto)}
            className={`${classeBotaoPrincipal} w-full`}
          >
            <Send size={16} aria-hidden="true" />
            Revisar e disparar
          </button>
          <p className="text-center text-xs text-texto-suave">Nada é enviado antes de você confirmar.</p>
        </aside>
      </form>

      <ConfirmarDisparo
        disparo={paraConfirmar}
        tituloFormulario={formulario?.titulo ?? ''}
        titulosEtiquetas={etiquetas.filter((e) => paraConfirmar?.idsEtiquetas.includes(e.idEtiqueta)).map((e) => e.titulo)}
        quantidade={publico.data?.vaoReceber ?? 0}
        pendente={criar.isPending}
        erro={erroGeral}
        onConfirmar={confirmar}
        onFechar={fecharConfirmacao}
      />

      <ConfirmarSaida ativo={alterado && !criar.isPending} />
    </>
  )
}
