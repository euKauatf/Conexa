import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { StatusFormulario } from '@/domain'
import type {
  FiltroFormularios,
  FormularioCriadoInfo,
  FormularioEdicao,
  FormularioItem,
  NovoFormulario,
  OpcoesFormulario,
  ResumoFormularios,
} from '../types'

export interface FormulariosService {
  listar(filtro: FiltroFormularios, pagina: PaginaRequest): Promise<PaginaResultado<FormularioItem>>
  obterResumo(filtro: FiltroFormularios): Promise<ResumoFormularios>
  obterOpcoes(): Promise<OpcoesFormulario>
  criar(dados: NovoFormulario): Promise<FormularioCriadoInfo>
  obter(idFormulario: number): Promise<FormularioEdicao | null>
  atualizar(idFormulario: number, dados: NovoFormulario): Promise<FormularioCriadoInfo>
  mudarStatus(idFormulario: number, status: StatusFormulario): Promise<void>
  excluir(idFormulario: number): Promise<void>
}
