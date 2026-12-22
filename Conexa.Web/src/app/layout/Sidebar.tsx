import type { CSSProperties } from 'react'
import { FolderOpen, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react'
import { NavLink } from 'react-router'
import { secoes } from '../navegacao'
import { useTema } from '../tema'
import { corDaSecao } from './useAbaAtiva'
import estilos from './PastaLayout.module.css'

interface SidebarProps {
  aberta: boolean
  onAlternar: () => void
}

export function Sidebar({ aberta, onAlternar }: SidebarProps) {
  const { tema, alternar } = useTema()
  const rotuloTema = tema === 'escuro' ? 'Modo claro' : 'Modo escuro'

  return (
    <aside className={`${estilos.lombada} ${aberta ? '' : estilos.lombadaFechada}`}>
      <div className="flex items-center gap-3 px-1.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-pasta-300 text-tinta">
          <FolderOpen size={20} />
        </span>
        {aberta && (
          <span className="leading-tight">
            <strong className="block text-[1.05rem] font-semibold tracking-tight text-sobre-estojo">Conexa</strong>
            <span className="text-xs text-estojo-texto">Egressos · UGB</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <nav className="flex flex-col gap-1.5" aria-label="Seções">
          {secoes.map((secao) => {
            const { caminho, titulo, icone: Icone } = secao
            return (
              <NavLink
                key={caminho}
                to={caminho}
                title={titulo}
                style={{ '--cor-secao': corDaSecao(secao) } as CSSProperties}
                className={({ isActive }) => `${estilos.itemMenu} ${isActive ? estilos.itemMenuAtivo : ''}`}
              >
                <Icone size={19} className="shrink-0" />
                {aberta && titulo}
                {aberta && <span className={estilos.corGaveta} aria-hidden="true" />}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {aberta && (
        <div className={estilos.portaEtiqueta}>
          <div className={estilos.etiqueta}>
            <span className="block text-xs text-texto-suave">Setor</span>
            <strong className="block text-sm font-semibold">Marketing UGB</strong>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <button type="button" onClick={alternar} aria-label={rotuloTema} title={rotuloTema} className={estilos.itemMenu}>
          {tema === 'escuro' ? <Sun size={19} /> : <Moon size={19} />}
          {aberta && rotuloTema}
        </button>

        <button
          type="button"
          onClick={onAlternar}
          aria-label={aberta ? 'Recolher menu' : 'Abrir menu'}
          className={estilos.itemMenu}
        >
          {aberta ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
          {aberta && 'Recolher'}
        </button>
      </div>
    </aside>
  )
}
