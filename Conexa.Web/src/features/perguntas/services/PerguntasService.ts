import type { PaginaRequest, PaginaResultado } from '@/shared/types/paginacao'
import type { FiltroPerguntas, NovaPergunta, OpcoesPergunta, PerguntaCriadaInfo, PerguntaEdicao, PerguntaItem, ResumoPerguntas } from '../types'

export interface PerguntasService {
  listar(filtro: FiltroPerguntas, pagina: PaginaRequest): Promise<PaginaResultado<PerguntaItem>>
  obterResumo(filtro: FiltroPerguntas): Promise<ResumoPerguntas>
  obterOpcoes(): Promise<OpcoesPergunta>
  criar(dados: NovaPergunta): Promise<PerguntaCriadaInfo>
  obter(idPergunta: number): Promise<PerguntaEdicao | null>
  atualizar(idPergunta: number, dados: NovaPergunta): Promise<PerguntaCriadaInfo>
  mudarAtivacao(idPergunta: number, ativa: boolean): Promise<void>
  excluir(idPergunta: number): Promise<void>
}
