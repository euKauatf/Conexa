import { Dialogo } from './Dialogo'
import { classeBotaoPrincipal, classeBotaoSecundario } from './estilos'

interface ConfirmarDescarteProps {
  aberto: boolean
  titulo: string
  rotuloDescartar: string
  onContinuar: () => void
  onDescartar: () => void
}

export function ConfirmarDescarte({ aberto, titulo, rotuloDescartar, onContinuar, onDescartar }: ConfirmarDescarteProps) {
  return (
    <Dialogo aberto={aberto} titulo={titulo} onFechar={onContinuar} estreito>
      <p className="text-sm text-texto-suave">O que você preencheu ainda não foi salvo e vai se perder.</p>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onDescartar} className={classeBotaoSecundario}>
          {rotuloDescartar}
        </button>
        <button type="button" onClick={onContinuar} className={classeBotaoPrincipal}>
          Continuar editando
        </button>
      </div>
    </Dialogo>
  )
}
