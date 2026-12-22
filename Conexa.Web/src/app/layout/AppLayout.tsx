import { useState, type CSSProperties } from 'react'
import { Outlet } from 'react-router'
import { AbasDaPasta } from './AbasDaPasta'
import { Sidebar } from './Sidebar'
import { useAbaAtiva } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

const LARGURA_DO_MENU_ABERTO = 1200

export function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(() => window.innerWidth >= LARGURA_DO_MENU_ABERTO)
  const { pathname, cor } = useAbaAtiva()

  return (
    <div className={estilos.pasta}>
      <Sidebar aberta={menuAberto} onAlternar={() => setMenuAberto((aberto) => !aberto)} />

      <div className={estilos.corpo} style={{ '--cor-aba-ativa': cor } as CSSProperties}>
        <div className={estilos.folhas}>
          <AbasDaPasta />
          <main className={estilos.folha}>
            <div key={pathname} className={estilos.conteudo}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
