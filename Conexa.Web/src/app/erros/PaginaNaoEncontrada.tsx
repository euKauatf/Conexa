import { FileQuestion } from 'lucide-react'
import { Link } from 'react-router'
import { classeBotaoPrincipal } from '@/shared/components/estilos'
import { FolhaDeAviso } from '@/shared/components/FolhaDeAviso'

export function PaginaNaoEncontrada() {
  return (
    <FolhaDeAviso icone={FileQuestion} titulo="Esta página não existe">
      <p>Confira o endereço ou escolha uma seção no menu.</p>
      <Link to="/" className={`${classeBotaoPrincipal} mt-3`}>
        Ir para o início
      </Link>
    </FolhaDeAviso>
  )
}
