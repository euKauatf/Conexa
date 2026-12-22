import type { Etiqueta } from '@/domain'
import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { EtiquetaEdicao, EtiquetaResumo, FiltroEtiquetas, NovaEtiqueta, OpcoesEtiqueta, ResumoEtiquetas } from '../types'

export interface EtiquetasService {
  listar(filtro: FiltroEtiquetas, pagina: PaginaRequest): Promise<PaginaResultado<EtiquetaResumo>>
  obterResumo(filtro: FiltroEtiquetas): Promise<ResumoEtiquetas>
  obterOpcoes(): Promise<OpcoesEtiqueta>
  criar(dados: NovaEtiqueta): Promise<Etiqueta>
  obter(idEtiqueta: number): Promise<EtiquetaEdicao | null>
  atualizar(idEtiqueta: number, dados: NovaEtiqueta): Promise<Etiqueta>
  excluir(idEtiqueta: number): Promise<void>
}
