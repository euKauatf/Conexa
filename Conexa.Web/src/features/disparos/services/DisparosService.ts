import type { DisparoCriadoInfo, EscolhaDePublico, NovoDisparo, OpcoesDisparo, PublicoDoDisparo } from '../types'

export interface DisparosService {
  obterOpcoes(): Promise<OpcoesDisparo>
  calcularPublico(escolha: EscolhaDePublico): Promise<PublicoDoDisparo>
  criar(dados: NovoDisparo): Promise<DisparoCriadoInfo>
}
