import { useLocation } from 'react-router'
import { secaoDoCaminho, type Secao } from '../navegacao'

export function corDaSecao(secao: Pick<Secao, 'cor'>): string {
  return `var(--color-div-${secao.cor})`
}

export function useAbaAtiva() {
  const { pathname } = useLocation()
  return { pathname, secao: secaoDoCaminho(pathname) }
}
