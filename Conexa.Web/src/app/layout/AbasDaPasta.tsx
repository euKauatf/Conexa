import type { CSSProperties } from 'react'
import { NavLink } from 'react-router'
import { secoes } from '../navegacao'
import { corDaSecao, useAbaAtiva } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

export function AbasDaPasta() {
  const { secao, cor } = useAbaAtiva()
  if (!secao) return null

  const outrasSecoes = secoes.filter((outra) => outra !== secao)

  return (
    <>
      <div aria-hidden="true" className={estilos.divisoria} style={{ '--fundo': 0, '--cor': cor } as CSSProperties} />
      {outrasSecoes.map((outra, indice) => (
        <div
          key={outra.caminho}
          aria-hidden="true"
          className={estilos.divisoria}
          style={{ '--fundo': indice + 1, '--cor': corDaSecao(outra) } as CSSProperties}
        />
      ))}

      <nav className={estilos.abas} aria-label={`Páginas de ${secao.titulo}`}>
        {secao.abas.map((aba) => (
          <NavLink key={aba.caminho} to={aba.caminho} className={({ isActive }) => `${estilos.aba} ${isActive ? estilos.abaAtiva : ''}`}>
            {aba.titulo}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
