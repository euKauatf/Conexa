import type { CSSProperties } from 'react'
import { NavLink } from 'react-router'
import { secoes } from '../navegacao'
import { AtalhosDasSecoes } from './AtalhosDasSecoes'
import { corDaSecao, useAbaAtiva } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

export function AbasDaPasta() {
  const { secao } = useAbaAtiva()
  if (!secao) return null

  const outrasSecoes = secoes.filter((outra) => outra !== secao)

  return (
    <>
      {outrasSecoes.map((outra, indice) => (
        <div
          key={outra.caminho}
          aria-hidden="true"
          className={estilos.divisoria}
          style={{ '--fundo': indice + 1, '--cor': corDaSecao(outra) } as CSSProperties}
        />
      ))}

      <div className={estilos.abas}>
        <nav className={estilos.abasDaSecao} aria-label={`Páginas de ${secao.titulo}`}>
          {secao.abas.map((aba) => (
            <NavLink key={aba.caminho} to={aba.caminho} className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}>
              {aba.titulo}
            </NavLink>
          ))}
        </nav>
        <AtalhosDasSecoes secoes={outrasSecoes} />
      </div>
    </>
  )
}
