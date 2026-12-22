import { useNavigate, useParams } from 'react-router'
import { AvisoDeEdicao } from '@/shared/components/AvisoDeEdicao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { CabecalhoDaEdicao, EdicaoCarregando, EdicaoNaoEncontrada } from '@/shared/components/EstadoDaEdicao'
import { textoSemFormatacao } from '@/shared/utils/textoRico'
import { FormularioDePergunta } from '../components/FormularioDePergunta'
import { useAtualizarPergunta, usePergunta } from '../hooks/useEdicaoPergunta'
import { rascunhoDaPergunta } from '../rascunho'

const LISTA = '/perguntas/lista'

function listarTitulos(titulos: string[]) {
  return titulos.map((t) => `“${t}”`).join(', ')
}

export function EditarPerguntaPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const pergunta = usePergunta(Number.isInteger(id) ? id : undefined)
  const atualizar = useAtualizarPergunta()

  if (!Number.isInteger(id) || pergunta.data === null) {
    return <EdicaoNaoEncontrada mensagem="Essa pergunta não existe." voltarPara={LISTA} />
  }
  if (!pergunta.data && pergunta.isError) {
    return <FalhaAoCarregar mensagem="Não foi possível carregar a pergunta." onTentarDeNovo={() => pergunta.refetch()} />
  }
  if (!pergunta.data) return <EdicaoCarregando />
  if (!pergunta.data.ativa && atualizar.isIdle) {
    return <EdicaoNaoEncontrada mensagem="Essa pergunta está desativada. Reative na lista para poder editar." voltarPara={LISTA} />
  }

  const { formularios } = pergunta.data
  const disparados = formularios.filter((f) => f.disparado)
  const abertos = formularios.filter((f) => !f.disparado)
  const jaEnviada = disparados.length > 0

  return (
    <section className="space-y-6">
      <CabecalhoDaEdicao
        rotulo="Editar pergunta"
        titulo={textoSemFormatacao(pergunta.data.texto)}
        descricao={
          jaEnviada
            ? 'As mudanças viram uma pergunta nova, para não mexer nas respostas que já chegaram.'
            : 'As mudanças valem para o banco de perguntas e para os formulários em que ela está.'
        }
        voltarPara={LISTA}
      />

      <FormularioDePergunta
        key={pergunta.data.idPergunta}
        idPergunta={id}
        inicial={rascunhoDaPergunta(pergunta.data)}
        textoBotao="Salvar alterações"
        rotuloLimpar="Desfazer alterações"
        aviso={
          jaEnviada ? (
            <AvisoDeEdicao>
              <p className="font-semibold">
                Essa pergunta já foi enviada aos egressos em {listarTitulos(disparados.map((f) => f.titulo))}.
              </p>
              <p>
                Se você mudar o enunciado ou o jeito de responder, o sistema cria outra pergunta a partir desta. A antiga sai do banco e continua só
                nos formulários já disparados, com as respostas dela.
                {abertos.length > 0 && ` A nova entra no lugar da antiga em ${listarTitulos(abertos.map((f) => f.titulo))}.`}
              </p>
              <p>Mudar só as etiquetas não cria outra pergunta.</p>
            </AvisoDeEdicao>
          ) : formularios.length > 0 ? (
            <AvisoDeEdicao>
              <p>
                Essa pergunta está em {listarTitulos(formularios.map((f) => f.titulo))}. Eles ainda não foram disparados, então as mudanças aparecem neles também.
              </p>
            </AvisoDeEdicao>
          ) : undefined
        }
        onSalvar={async (dados) => {
          const salva = await atualizar.mutateAsync({ id, dados })
          const criouOutra = salva.idPergunta !== id
          navigate(LISTA, {
            state: {
              idDestaque: salva.idPergunta,
              rotulo: criouOutra ? 'Nova' : 'Editada',
              mensagem: criouOutra
                ? 'Criamos uma pergunta nova com as mudanças. A antiga foi desativada e continua nos formulários já disparados.'
                : 'A pergunta foi atualizada.',
            },
          })
        }}
      />
    </section>
  )
}
