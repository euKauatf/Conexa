import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Secao } from '../navegacao'
import { corDaSecao } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

interface AtalhosDasSecoesProps {
  secoes: Secao[]
}

export function AtalhosDasSecoes({ secoes }: AtalhosDasSecoesProps) {
  return (
    <div className={estilos.atalhos} aria-hidden="true">
      {secoes.map(({ icone: Icone, ...secao }, indice) => (
        <Link
          key={secao.caminho}
          to={secao.caminho}
          tabIndex={-1}
          title={secao.titulo}
          className={estilos.atalho}
          style={{ '--cor': corDaSecao(secao), '--camada': secoes.length - indice } as CSSProperties}
        >
          <Icone size={15} />
        </Link>
      ))}
    </div>
  )
}
