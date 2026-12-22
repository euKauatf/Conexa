import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { CircleAlert, LoaderCircle, RotateCcw, Save } from 'lucide-react'
import { rotuloSituacao, rotuloStatusFormulario, rotuloTipoEtiqueta, rotuloTipoPergunta, Situacao } from '@/domain'
import { Campo } from '@/shared/components/Campo'
import { ConfirmarSaida } from '@/shared/components/ConfirmarSaida'
import { classeEntrada } from '@/shared/components/estilos'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { SecaoFormulario } from '@/shared/components/SecaoFormulario'
import { SeletorDeChips } from '@/shared/components/SeletorDeChips'
import { SeletorPesquisavel } from '@/shared/components/SeletorPesquisavel'
import { ErroDeCampo, ErroDeRegra } from '@/shared/utils/erros'
import { semChave } from '@/shared/utils/objeto'
import { plural } from '@/shared/utils/texto'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { useOpcoesEtiqueta } from '../hooks/useOpcoesEtiqueta'
import { rascunhoMudou } from '../rascunho'
import type { ErrosEtiqueta, NovaEtiqueta, RascunhoEtiqueta } from '../types'
import { LIMITE_DESCRICAO, LIMITE_TITULO, validarEtiqueta } from '../validacao'
import { EtiquetaVisual } from './EtiquetaVisual'
import { SeletorDeCor } from './SeletorDeCor'
import { SeletorDeTipo } from './SeletorDeTipo'

const OPCOES_SITUACAO = Object.values(Situacao).map((valor) => ({ valor, rotulo: rotuloSituacao[valor] }))

const ORDEM_DOS_CAMPOS: (keyof RascunhoEtiqueta)[] = ['titulo', 'tipo', 'descricao', 'situacoes']

interface FormularioDeEtiquetaProps {
  inicial: RascunhoEtiqueta
  textoBotao: string
  rotuloLimpar: string
  aviso?: ReactNode
  onSalvar: (dados: NovaEtiqueta) => Promise<unknown>
}

export function FormularioDeEtiqueta({ inicial, textoBotao, rotuloLimpar, aviso, onSalvar }: FormularioDeEtiquetaProps) {
  const [rascunho, setRascunho] = useState(inicial)
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const [errosDoServidor, setErrosDoServidor] = useState<ErrosEtiqueta>({})
  const [erroGeral, setErroGeral] = useState('')
  const [salvando, setSalvando] = useState(false)

  const opcoes = useOpcoesEtiqueta()

  const validacao = validarEtiqueta(rascunho)
  const erros: ErrosEtiqueta = {
    ...(tentouEnviar && !validacao.valido ? validacao.erros : {}),
    ...errosDoServidor,
  }
  const quantidadeDeErros = Object.values(erros).filter(Boolean).length

  const cursos = opcoes.data?.cursos ?? []
  const nomesDosCursos = cursos.filter((c) => rascunho.idsCursos.includes(c.idCurso)).map((c) => c.nome)
  const quantidadeDeCursos = plural(rascunho.idsCursos.length, 'curso', 'cursos')
  const resumoDosCursos =
    rascunho.idsCursos.length === 0 ? undefined : nomesDosCursos.length === 1 ? nomesDosCursos[0] : quantidadeDeCursos
  const textoDosCursos = rascunho.idsCursos.length === 0 ? 'Todos' : nomesDosCursos.join(', ') || quantidadeDeCursos
  const subtituloDaPrevia = [rascunho.tipo && rotuloTipoEtiqueta[rascunho.tipo], resumoDosCursos].filter(Boolean).join(' · ')

  const perguntasDesativadas = (opcoes.data?.perguntas ?? []).filter((p) => !p.ativa && rascunho.idsPerguntas.includes(p.idPergunta)).length
  const textoDasPerguntas = [
    plural(rascunho.idsPerguntas.length - perguntasDesativadas, 'vinculada', 'vinculadas'),
    perguntasDesativadas > 0 && plural(perguntasDesativadas, 'desativada', 'desativadas'),
  ]
    .filter(Boolean)
    .join(' + ')

  const temPublicoMarcado = rascunho.idsCursos.length > 0 || rascunho.periodosLetivos.length > 0
  const temVinculoMarcado = rascunho.idsFormularios.length > 0 || rascunho.idsPerguntas.length > 0

  function atualizar<K extends keyof RascunhoEtiqueta>(campo: K, valor: RascunhoEtiqueta[K]) {
    setRascunho((atual) => ({ ...atual, [campo]: valor }))
    setErrosDoServidor((atuais) => semChave(atuais, campo))
  }

  function focarPrimeiroErro(errosAtuais: ErrosEtiqueta) {
    const campo = ORDEM_DOS_CAMPOS.find((c) => errosAtuais[c])
    if (campo) document.getElementById(campo)?.focus()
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
        setErroGeral(erro instanceof ErroDeRegra ? erro.message : 'Não foi possível salvar a etiqueta. Tente de novo.')
      }
    } finally {
      setSalvando(false)
    }
  }

  return (
    <>
      <ConfirmarSaida ativo={!salvando && rascunhoMudou(rascunho, inicial)} />

      {erroGeral && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          <CircleAlert size={18} aria-hidden="true" />
          {erroGeral}
        </p>
      )}

    <form noValidate onSubmit={enviar} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="space-y-5">
        {aviso}
        <SecaoFormulario numero={1} titulo="Identificação" descricao="Como a etiqueta aparece no sistema.">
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
                placeholder="Ex.: Atuando na área"
                autoComplete="off"
                className={classeEntrada}
              />
            )}
          </Campo>

          <Campo id="tipo" rotulo="Tipo" obrigatorio grupo erro={erros.tipo}>
            {(atributos) => <SeletorDeTipo valor={rascunho.tipo} onChange={(tipo) => atualizar('tipo', tipo)} atributos={atributos} />}
          </Campo>

          <Campo id="cor" rotulo="Cor" grupo ajuda="A cor da etiqueta nas listas e nos filtros.">
            {() => <SeletorDeCor valor={rascunho.cor} onChange={(cor) => atualizar('cor', cor)} />}
          </Campo>

          <Campo
            id="descricao"
            rotulo="Descrição"
            erro={erros.descricao}
            ajuda="Explique quando usar a etiqueta, para o resto da equipe."
            extra={
              <span className="text-xs font-normal text-texto-suave tabular-nums">
                {rascunho.descricao.length}/{LIMITE_DESCRICAO}
              </span>
            }
          >
            {(atributos) => (
              <textarea
                {...atributos}
                rows={3}
                value={rascunho.descricao}
                maxLength={LIMITE_DESCRICAO}
                onChange={(e) => atualizar('descricao', e.target.value)}
                placeholder="Ex.: Egressos que trabalham em algo ligado ao curso que fizeram."
                className={`${classeEntrada} resize-y`}
              />
            )}
          </Campo>
        </SecaoFormulario>

        <SecaoFormulario numero={2} titulo="Público" descricao="Para quais egressos a etiqueta faz sentido.">
          <Campo
            id="situacoes"
            rotulo="Situações"
            obrigatorio
            grupo
            erro={erros.situacoes}
            extra={
              <button
                type="button"
                onClick={() =>
                  atualizar(
                    'situacoes',
                    rascunho.situacoes.length === OPCOES_SITUACAO.length ? [] : OPCOES_SITUACAO.map((o) => o.valor),
                  )
                }
                className="cursor-pointer text-xs font-medium text-aero-600 underline underline-offset-2 hover:text-aero-800"
              >
                {rascunho.situacoes.length === OPCOES_SITUACAO.length ? 'Limpar' : 'Marcar todas'}
              </button>
            }
          >
            {() => (
              <SeletorDeChips
                opcoes={OPCOES_SITUACAO}
                selecionados={rascunho.situacoes}
                onChange={(situacoes) => atualizar('situacoes', situacoes)}
                invalido={Boolean(erros.situacoes)}
              />
            )}
          </Campo>

          {opcoes.isLoadingError ? (
            <FalhaAoCarregar
              mensagem="Não foi possível carregar os cursos e períodos."
              detalhe={temPublicoMarcado ? 'O que já estava marcado continua valendo.' : 'Se salvar assim, a etiqueta vale para todos os cursos e períodos.'}
              onTentarDeNovo={() => opcoes.refetch()}
            />
          ) : (
            <>
              <Campo id="cursos" rotulo="Cursos específicos" ajuda="Sem nenhum marcado, vale para todos os cursos.">
                {(atributos) => (
                  <SeletorPesquisavel
                    atributos={atributos}
                    placeholder="Pesquisar cursos"
                    carregando={opcoes.isPending}
                    itens={cursos.map((c) => ({ id: c.idCurso, titulo: c.nome }))}
                    selecionados={rascunho.idsCursos}
                    onChange={(ids) => atualizar('idsCursos', ids)}
                  />
                )}
              </Campo>

              <Campo id="periodos" rotulo="Períodos letivos" grupo ajuda="Sem nenhum marcado, vale para todos os períodos.">
                {() =>
                  opcoes.isPending ? (
                    <div className="h-8 w-64 animate-pulse rounded-full bg-papel-3" />
                  ) : (
                    <SeletorDeChips
                      opcoes={(opcoes.data?.periodosLetivos ?? []).map((p) => ({ valor: p, rotulo: p }))}
                      selecionados={rascunho.periodosLetivos}
                      onChange={(periodos) => atualizar('periodosLetivos', periodos)}
                    />
                  )
                }
              </Campo>
            </>
          )}
        </SecaoFormulario>

        <SecaoFormulario
          numero={3}
          titulo="Vínculos"
          descricao="Já deixe a etiqueta presa a formulários e perguntas, se quiser."
        >
          {opcoes.isLoadingError ? (
            <FalhaAoCarregar
              mensagem="Não foi possível carregar os formulários e perguntas."
              detalhe={temVinculoMarcado ? 'Os vínculos que já existiam continuam valendo.' : 'Dá para salvar assim e fazer os vínculos depois.'}
              onTentarDeNovo={() => opcoes.refetch()}
            />
          ) : (
            <>
              <Campo id="formularios" rotulo="Formulários">
                {(atributos) => (
                  <SeletorPesquisavel
                    atributos={atributos}
                    placeholder="Pesquisar formulários"
                    carregando={opcoes.isPending}
                    itens={(opcoes.data?.formularios ?? []).map((f) => ({
                      id: f.idFormulario,
                      titulo: f.titulo,
                      detalhe: `${rotuloStatusFormulario[f.status]} · ${plural(f.quantidadePerguntas, 'pergunta', 'perguntas')}`,
                    }))}
                    selecionados={rascunho.idsFormularios}
                    onChange={(ids) => atualizar('idsFormularios', ids)}
                  />
                )}
              </Campo>

              <Campo id="perguntas" rotulo="Perguntas">
                {(atributos) => (
                  <SeletorPesquisavel
                    atributos={atributos}
                    placeholder="Pesquisar perguntas"
                    carregando={opcoes.isPending}
                    itens={(opcoes.data?.perguntas ?? [])
                      .filter((p) => p.ativa || inicial.idsPerguntas.includes(p.idPergunta))
                      .map((p) => ({
                        id: p.idPergunta,
                        titulo: textoSemFormatacao(p.texto),
                        detalhe: p.ativa ? rotuloTipoPergunta[p.tipo] : `${rotuloTipoPergunta[p.tipo]} · Desativada`,
                      }))}
                    selecionados={rascunho.idsPerguntas}
                    onChange={(ids) => atualizar('idsPerguntas', ids)}
                  />
                )}
              </Campo>
            </>
          )}
        </SecaoFormulario>
      </div>

      <aside className="entrar space-y-4 xl:sticky xl:top-0" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="fita rounded-lg border border-borda bg-ficha p-5 shadow-papel">
          <p className="text-xs font-semibold text-texto">Prévia</p>
          <div className="mt-4 mb-2">
            <EtiquetaVisual
              grande
              titulo={rascunho.titulo.trim() || 'Título da etiqueta'}
              cor={rascunho.cor}
              subtitulo={subtituloDaPrevia || 'Genérica ou específica'}
            />
          </div>
          {rascunho.descricao.trim() && <p className="mt-3 text-sm text-texto-suave">{rascunho.descricao.trim()}</p>}

          <dl className="mt-5 space-y-2 border-t border-dashed border-borda-forte pt-4 text-sm">
            {[
              ['Situações', rascunho.situacoes.length ? rascunho.situacoes.map((s) => rotuloSituacao[s]).join(', ') : '—'],
              ['Cursos', textoDosCursos],
              ['Períodos', rascunho.periodosLetivos.length ? rascunho.periodosLetivos.join(', ') : 'Todos'],
              ['Formulários', plural(rascunho.idsFormularios.length, 'vinculado', 'vinculados')],
              ['Perguntas', textoDasPerguntas],
            ].map(([termo, valor]) => (
              <div key={termo} className="flex justify-between gap-3">
                <dt className="text-texto-suave">{termo}</dt>
                <dd className="text-right font-medium text-texto">{valor}</dd>
              </div>
            ))}
          </dl>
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
    </>
  )
}
