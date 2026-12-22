import { useNavigate, useParams } from 'react-router'
import { AvisoDeEdicao } from '@/shared/components/AvisoDeEdicao'
import { FalhaAoCarregar } from '@/shared/components/FalhaAoCarregar'
import { CabecalhoDaEdicao, EdicaoCarregando, EdicaoNaoEncontrada } from '@/shared/components/EstadoDaEdicao'
import { plural } from '@/shared/utils/texto'
import { FormularioDeEtiqueta } from '../components/FormularioDeEtiqueta'
import { useAtualizarEtiqueta, useEtiqueta } from '../hooks/useEdicaoEtiqueta'
import { rascunhoDaEtiqueta } from '../rascunho'

const LISTA = '/etiquetas/lista'

export function EditarEtiquetaPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const etiqueta = useEtiqueta(Number.isInteger(id) ? id : undefined)
  const atualizar = useAtualizarEtiqueta()

  if (!Number.isInteger(id) || etiqueta.data === null) {
    return <EdicaoNaoEncontrada mensagem="Essa etiqueta não existe." voltarPara={LISTA} />
  }
  if (etiqueta.isLoadingError) {
    return <FalhaAoCarregar mensagem="Não foi possível carregar a etiqueta." onTentarDeNovo={() => etiqueta.refetch()} />
  }
  if (!etiqueta.data) return <EdicaoCarregando />

  const { usosEmDisparos } = etiqueta.data

  return (
    <section className="space-y-6">
      <CabecalhoDaEdicao
        rotulo="Editar etiqueta"
        titulo={etiqueta.data.titulo}
        descricao="Mude o nome, o público ou os vínculos da etiqueta."
        voltarPara={LISTA}
      />

      <FormularioDeEtiqueta
        key={etiqueta.data.idEtiqueta}
        inicial={rascunhoDaEtiqueta(etiqueta.data)}
        textoBotao="Salvar alterações"
        rotuloLimpar="Desfazer alterações"
        aviso={
          <AvisoDeEdicao>
            {usosEmDisparos > 0 ? (
              <>
                <p className="font-semibold">Essa etiqueta já foi usada em {plural(usosEmDisparos, 'disparo', 'disparos')}.</p>
                <p>Mudar o público vale só para os próximos disparos. Quem já recebeu um formulário continua no histórico.</p>
              </>
            ) : (
              <p>Mudar situações, cursos ou períodos muda quem entra nos próximos disparos com essa etiqueta.</p>
            )}
          </AvisoDeEdicao>
        }
        onSalvar={async (dados) => {
          await atualizar.mutateAsync({ id, dados })
          navigate(LISTA, { state: { idDestaque: id, rotulo: 'Editada', mensagem: `A etiqueta “${dados.titulo}” foi atualizada.` } })
        }}
      />
    </section>
  )
}
