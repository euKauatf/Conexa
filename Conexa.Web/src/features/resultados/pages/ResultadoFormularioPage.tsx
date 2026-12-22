import { useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import { FileDown, LoaderCircle, ShieldCheck } from 'lucide-react'
import { StatusFormularioBadge } from '@/features/formularios/components/StatusFormularioBadge'
import { CabecalhoDaEdicao, EdicaoCarregando, EdicaoNaoEncontrada } from '@/shared/components/EstadoDaEdicao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { FichaIndice } from '@/shared/components/FichaIndice'
import { baixarArquivo } from '@/shared/utils/csv'
import { csvDasRespostas, csvDoResumo } from '../exportacao'
import { descreverRespostas, explicacaoDaProtecao, nomeDoArquivo, percentual } from '../formatos'
import { CartaoDoResultado } from '../components/CartaoDoResultado'
import { useRespostasAnonimas, useResultadoFormulario } from '../hooks/useResultados'
import type { FiltroResultado, ResultadoFormulario } from '../types'

const classeRotulo = 'mb-1 block text-xs font-semibold text-texto'
const classeSelect =
  'w-full cursor-pointer rounded-lg border border-borda-forte bg-campo px-2.5 py-2 text-sm text-texto outline-none focus:border-aero-500 focus:ring-2 focus:ring-aero-100'
const classeBotao =
  'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-borda-forte bg-campo px-3.5 py-2 text-sm font-medium text-aero-800 shadow-cartao transition-colors hover:border-aero-400 disabled:cursor-not-allowed disabled:opacity-50'

function descreverRecorte(resultado: ResultadoFormulario, filtro: FiltroResultado): string {
  const disparo = resultado.opcoes.disparos.find((d) => d.idDisparo === filtro.idDisparo)?.nome
  const curso = resultado.opcoes.cursos.find((c) => c.idCurso === filtro.idCurso)?.nome
  return [disparo ?? 'Todos os disparos', curso ?? 'Todos os cursos'].join(' · ')
}

export function ResultadoFormularioPage() {
  const idFormulario = Number(useParams().id)
  const [filtro, setFiltro] = useState<FiltroResultado>({})
  const { data: resultado, isPending, isError, isPlaceholderData, refetch } = useResultadoFormulario(idFormulario, filtro)
  const respostasAnonimas = useRespostasAnonimas(idFormulario)

  if (isPending) return <EdicaoCarregando />
  if (isError && !resultado) {
    return (
      <FalhaAoCarregar
        mensagem="Não foi possível carregar os resultados."
        detalhe={
          <Link to="/resultados/lista" className="underline underline-offset-2">
            Voltar para a lista
          </Link>
        }
        onTentarDeNovo={() => refetch()}
      />
    )
  }
  if (!resultado) return <EdicaoNaoEncontrada mensagem="Este formulário não existe ou foi excluído." voltarPara="/resultados/lista" />

  const { participacao } = resultado
  const recorte = descreverRecorte(resultado, filtro)
  const filtrando = filtro.idDisparo !== undefined || filtro.idCurso !== undefined
  const podeExportar = !isPlaceholderData && resultado.perguntas.some((p) => p.protecao === 'nenhuma')

  function mudarFiltro(novo: FiltroResultado) {
    respostasAnonimas.reset()
    setFiltro(novo)
  }

  function filtrar(campo: keyof FiltroResultado, valor: string) {
    mudarFiltro({ ...filtro, [campo]: valor ? Number(valor) : undefined })
  }

  function exportarResumo() {
    if (!resultado) return
    baixarArquivo(nomeDoArquivo('resumo', resultado.titulo), csvDoResumo(resultado, recorte))
  }

  function exportarRespostas() {
    if (!resultado) return
    respostasAnonimas.mutate(filtro, {
      onSuccess: (tabela) => baixarArquivo(nomeDoArquivo('respostas-anonimas', resultado.titulo), csvDasRespostas(tabela)),
    })
  }

  return (
    <section className="space-y-6">
      <CabecalhoDaEdicao
        rotulo="Resultados"
        titulo={resultado.titulo}
        descricao="Totais anônimos das respostas. Use os filtros para ver um disparo ou um curso específico."
        voltarPara="/resultados/lista"
        extra={<StatusFormularioBadge status={resultado.status} />}
      />

      <div className={`grid grid-cols-2 gap-4 transition-opacity lg:grid-cols-4 ${isPlaceholderData ? 'opacity-60' : ''}`}>
        <FichaIndice
          rotulo="Enviados"
          valor={participacao.enviados}
          detalhe={
            participacao.naoEntregues === 0
              ? 'todos chegaram'
              : participacao.naoEntregues === 1
                ? '1 não chegou'
                : `${participacao.naoEntregues} não chegaram`
          }
          ordem={0}
        />
        <FichaIndice
          rotulo="Respostas"
          valor={participacao.respondidos}
          detalhe={
            participacao.pessoas === participacao.respondidos
              ? `em ${participacao.entregues} envios entregues`
              : `de ${participacao.pessoas} pessoas, em ${participacao.entregues} envios entregues`
          }
          ordem={1}
        />
        <FichaIndice
          rotulo="Taxa de resposta"
          valor={percentual(participacao.respondidos, participacao.entregues)}
          detalhe="dos envios entregues"
          ordem={2}
        />
        <FichaIndice
          rotulo="Sem resposta"
          valor={participacao.entregues - participacao.respondidos}
          detalhe="envios entregues sem resposta"
          ordem={3}
        />
      </div>

      <div className="bg-ficha entrar space-y-3 rounded-xl border border-borda p-4 shadow-cartao" style={{ '--ordem': 4 } as CSSProperties}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <label htmlFor="filtro-disparo" className={classeRotulo}>
              Disparo
            </label>
            <select id="filtro-disparo" value={filtro.idDisparo ?? ''} onChange={(e) => filtrar('idDisparo', e.target.value)} className={classeSelect}>
              <option value="">Todos os disparos</option>
              {resultado.opcoes.disparos.map((d) => (
                <option key={d.idDisparo} value={d.idDisparo}>
                  {d.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-48 flex-1">
            <label htmlFor="filtro-curso" className={classeRotulo}>
              Curso
            </label>
            <select id="filtro-curso" value={filtro.idCurso ?? ''} onChange={(e) => filtrar('idCurso', e.target.value)} className={classeSelect}>
              <option value="">Todos os cursos</option>
              {resultado.opcoes.cursos.map((c) => (
                <option key={c.idCurso} value={c.idCurso}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
          {filtrando && (
            <button
              type="button"
              onClick={() => mudarFiltro({})}
              className="cursor-pointer px-1 py-2 text-sm font-medium text-aero-600 underline underline-offset-2 hover:text-aero-800"
            >
              Limpar filtros
            </button>
          )}
          <div className="ml-auto flex flex-wrap gap-2">
            <button type="button" onClick={exportarResumo} disabled={!podeExportar} className={classeBotao}>
              <FileDown size={16} aria-hidden="true" />
              Resumo (CSV)
            </button>
            <button
              type="button"
              onClick={exportarRespostas}
              disabled={!podeExportar || respostasAnonimas.isPending}
              className={classeBotao}
            >
              {respostasAnonimas.isPending ? (
                <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <FileDown size={16} aria-hidden="true" />
              )}
              Respostas anônimas (CSV)
            </button>
          </div>
        </div>
        <p className="flex items-start gap-1.5 text-xs text-texto-suave">
          <ShieldCheck size={14} className="mt-px shrink-0 text-ok" aria-hidden="true" />
          Os arquivos não trazem nome, e-mail, matrícula nem data de resposta. O curso só aparece no resumo, quando você filtra por ele. Perguntas ocultas na tela também ficam ocultas nos arquivos.
        </p>
        {respostasAnonimas.isError && <p className="text-sm text-perigo">{respostasAnonimas.error.message}</p>}
      </div>

      {resultado.protecao !== 'nenhuma' ? (
        <div className="fita bg-ficha entrar mx-auto max-w-lg rounded-md border border-borda px-6 pt-8 pb-7 text-center shadow-cartao">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-pasta-100 text-pasta-700">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-3 font-semibold text-aero-800">{participacao.respondidos === 0 ? 'Sem respostas neste recorte' : 'Resultados ocultos neste recorte'}</h2>
          <p className="mt-1.5 text-sm text-texto-suave">
            {participacao.respondidos === 0
              ? 'Ainda não há respostas aqui.'
              : `Há ${descreverRespostas(participacao.respondidos, participacao.pessoas)} aqui. ${explicacaoDaProtecao[resultado.protecao]}`}
            {filtrando && ' Tente um recorte maior nos filtros.'}
          </p>
        </div>
      ) : (
        <div className={`grid gap-5 transition-opacity xl:grid-cols-2 ${isPlaceholderData ? 'opacity-60' : ''}`}>
          {resultado.perguntas.map((pergunta, indice) => (
            <CartaoDoResultado key={pergunta.idPergunta} pergunta={pergunta} numero={indice + 1} respostas={participacao.respondidos} />
          ))}
        </div>
      )}
    </section>
  )
}
