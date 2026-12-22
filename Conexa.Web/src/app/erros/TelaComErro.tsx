import { RotateCw, TriangleAlert } from 'lucide-react'
import { classeBotaoPrincipal } from '@/shared/components/estilos'
import { FolhaDeAviso } from '@/shared/components/FolhaDeAviso'

interface TelaComErroProps {
  orientacao: string
}

export function TelaComErro({ orientacao }: TelaComErroProps) {
  return (
    <div role="alert">
      <FolhaDeAviso icone={TriangleAlert} titulo="Algo deu errado nesta página">
        <p>{orientacao}</p>
        <button type="button" onClick={() => window.location.reload()} className={`${classeBotaoPrincipal} mt-3`}>
          <RotateCw size={16} aria-hidden="true" />
          Recarregar a página
        </button>
      </FolhaDeAviso>
    </div>
  )
}
