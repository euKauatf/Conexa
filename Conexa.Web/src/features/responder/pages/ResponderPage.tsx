import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { CalendarX2, CircleCheck, LinkIcon, MailCheck, RotateCw } from 'lucide-react'
import { FolhaDeAviso } from '@/shared/components/FolhaDeAviso'
import { FormularioDeResposta } from '../components/FormularioDeResposta'
import { PaginaDoEgresso } from '../components/PaginaDoEgresso'
import { useLinkDeResposta } from '../hooks/useResponder'

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })

function Carregando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Carregando o formulário">
      <div className="h-36 animate-pulse rounded-xl bg-papel-3/70" />
      <div className="h-32 animate-pulse rounded-xl bg-papel-3/70" />
      <div className="h-32 animate-pulse rounded-xl bg-papel-3/70" />
    </div>
  )
}

export function ResponderPage() {
  const codigo = useParams().codigo ?? ''
  const link = useLinkDeResposta(codigo)
  const [enviado, setEnviado] = useState(false)
  const dados = link.data

  useEffect(() => {
    document.title = dados?.situacao === 'aberto' ? `${dados.formulario.titulo} · UGB` : 'Pesquisa com egressos · UGB'
  }, [dados])

  const aba =
    enviado || dados?.situacao === 'respondido'
      ? { aba: 'Recebido', cor: 'var(--color-div-4)' }
      : dados?.situacao === 'encerrado' || dados?.situacao === 'invalido'
        ? { aba: dados.situacao === 'encerrado' ? 'Encerrado' : 'Link', cor: 'var(--color-div-1)' }
        : { aba: 'Formulário', cor: 'var(--color-div-3)' }

  function conteudo() {
    if (link.isPending) return <Carregando />

    if (link.isError || !dados) {
      return (
        <FolhaDeAviso icone={RotateCw} titulo="Não foi possível abrir o formulário">
          <p>Confira a sua internet e tente de novo.</p>
          <button
            type="button"
            onClick={() => link.refetch()}
            className="mt-3 cursor-pointer rounded-lg bg-aero-800 px-5 py-2.5 text-sm font-semibold text-sobre-cor hover:bg-aero-700"
          >
            Tentar de novo
          </button>
        </FolhaDeAviso>
      )
    }

    if (dados.situacao === 'invalido') {
      return (
        <FolhaDeAviso icone={LinkIcon} titulo="Link não encontrado">
          <p>Confira se você abriu o link inteiro, do jeito que chegou na mensagem.</p>
        </FolhaDeAviso>
      )
    }

    if (enviado) {
      return (
        <FolhaDeAviso icone={CircleCheck} tom="ok" titulo={`Obrigado, ${dados.primeiroNome}!`}>
          <p>Suas respostas foram enviadas. Elas ajudam a UGB a entender a trajetória de quem passou por aqui.</p>
          <p>Você já pode fechar esta página.</p>
        </FolhaDeAviso>
      )
    }

    if (dados.situacao === 'respondido') {
      return (
        <FolhaDeAviso icone={MailCheck} tom="ok" titulo={`Você já respondeu, ${dados.primeiroNome}`}>
          <p>Recebemos as suas respostas em {formatoData.format(new Date(dados.dataResposta))}. Obrigado por participar!</p>
        </FolhaDeAviso>
      )
    }

    if (dados.situacao === 'encerrado') {
      return (
        <FolhaDeAviso icone={CalendarX2} titulo="Este formulário já foi encerrado">
          <p>O prazo para responder terminou em {formatoData.format(new Date(dados.dataLimite))}.</p>
          <p>Obrigado pelo interesse, {dados.primeiroNome}.</p>
        </FolhaDeAviso>
      )
    }

    return (
      <FormularioDeResposta
        codigo={codigo}
        primeiroNome={dados.primeiroNome}
        dataLimite={dados.dataLimite}
        formulario={dados.formulario}
        onEnviado={() => {
          setEnviado(true)
          window.scrollTo({ top: 0 })
        }}
      />
    )
  }

  return (
    <PaginaDoEgresso aba={aba.aba} cor={aba.cor}>
      {conteudo()}
    </PaginaDoEgresso>
  )
}
