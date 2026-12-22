import { useNavigate, useParams } from 'react-router'
import { StatusFormulario } from '@/domain'
import { AvisoDeEdicao } from '@/shared/components/AvisoDeEdicao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { CabecalhoDaEdicao, EdicaoCarregando, EdicaoNaoEncontrada } from '@/shared/components/EstadoDaEdicao'
import { plural } from '@/shared/utils/texto'
import { acoesDaEdicao } from '../acoes'
import { EditorDeFormulario } from '../components/EditorDeFormulario'
import { StatusFormularioBadge } from '../components/StatusFormularioBadge'
import { useAtualizarFormulario, useFormulario } from '../hooks/useEdicaoFormulario'
import { useOpcoesFormulario } from '../hooks/useOpcoesFormulario'
import { rascunhoDoFormulario } from '../rascunho'

const LISTA = '/formularios/lista'

function mensagemDoSalvamento(titulo: string, antes: StatusFormulario, depois: StatusFormulario) {
  if (antes !== depois && depois === StatusFormulario.Publicado) return `“${titulo}” foi publicado e já pode ir num disparo.`
  if (antes !== depois && depois === StatusFormulario.Rascunho) return `“${titulo}” voltou para rascunho.`
  return `O formulário “${titulo}” foi atualizado.`
}

export function EditarFormularioPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const formulario = useFormulario(Number.isInteger(id) ? id : undefined)
  const opcoes = useOpcoesFormulario()
  const atualizar = useAtualizarFormulario()

  function tentarDeNovo() {
    if (formulario.isLoadingError) formulario.refetch()
    if (opcoes.isLoadingError) opcoes.refetch()
  }

  if (!Number.isInteger(id) || formulario.data === null) {
    return <EdicaoNaoEncontrada mensagem="Esse formulário não existe." voltarPara={LISTA} />
  }
  if (formulario.isLoadingError || opcoes.isLoadingError) {
    return <FalhaAoCarregar mensagem="Não foi possível carregar o formulário." onTentarDeNovo={tentarDeNovo} />
  }
  if (!formulario.data || opcoes.isPending) return <EdicaoCarregando />

  const { status, quantidadeDisparos } = formulario.data
  const jaDisparado = quantidadeDisparos > 0

  return (
    <section className="space-y-6">
      <CabecalhoDaEdicao
        rotulo="Editar formulário"
        titulo={formulario.data.titulo}
        descricao="Mude o texto, as etiquetas ou as perguntas do formulário."
        voltarPara={LISTA}
        extra={<StatusFormularioBadge status={status} />}
      />

      <EditorDeFormulario
        key={formulario.data.idFormulario}
        inicial={rascunhoDoFormulario(formulario.data)}
        acoes={acoesDaEdicao(status, jaDisparado)}
        rotuloLimpar="Desfazer alterações"
        perguntasTravadas={jaDisparado}
        aviso={
          jaDisparado ? (
            <AvisoDeEdicao travado>
              <p className="font-semibold">Esse formulário já foi usado em {plural(quantidadeDisparos, 'disparo', 'disparos')}.</p>
              <p>
                As perguntas e a ordem delas ficam travadas, para as respostas que já chegaram continuarem fazendo sentido. Dá para mudar o título, o texto de abertura e as etiquetas. Para mudar as perguntas, crie um formulário novo.
              </p>
            </AvisoDeEdicao>
          ) : status === StatusFormulario.Arquivado ? (
            <AvisoDeEdicao>
              <p>Esse formulário está arquivado e não aparece nas opções de disparo. Para usar de novo, desarquive na lista.</p>
            </AvisoDeEdicao>
          ) : undefined
        }
        onSalvar={async (dados) => {
          await atualizar.mutateAsync({ id, dados })
          navigate(LISTA, {
            state: { idDestaque: id, rotulo: 'Editado', mensagem: mensagemDoSalvamento(dados.titulo, status, dados.status) },
          })
        }}
      />
    </section>
  )
}
