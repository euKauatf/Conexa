import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EgressoResumo, FichaEgresso, FiltroEgressos, OpcoesEgressos, ResumoEgressos } from '../types'

export interface EgressosService {
  listar(filtro: FiltroEgressos, pagina: PaginaRequest): Promise<PaginaResultado<EgressoResumo>>
  obterResumo(filtro: FiltroEgressos): Promise<ResumoEgressos>
  obterOpcoes(): Promise<OpcoesEgressos>
  obterFicha(idPessoa: number): Promise<FichaEgresso | null>
}
