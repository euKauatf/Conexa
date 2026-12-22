import { useLocation } from 'react-router'
import { secaoDoCaminho, secoes, type Secao } from '../navegacao'

const TOTAL_CORES = 8

export function corDaDivisoria(n: number): string {
  return `var(--color-div-${(((n % TOTAL_CORES) + TOTAL_CORES) % TOTAL_CORES) + 1})`
}

export function corDaSecao(secao: Secao): string {
  return `var(--color-div-${secao.cor})`
}

export function useAbaAtiva() {
  const { pathname } = useLocation()
  const secao = secaoDoCaminho(pathname)

  return { pathname, secao, cor: corDaSecao(secao ?? secoes[0]) }
}
