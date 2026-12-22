import type { DisparosService } from '@/features/disparos/services/DisparosService'
import { DisparosMockService } from '@/features/disparos/services/DisparosMockService'
import type { EgressosService } from '@/features/egressos/services/EgressosService'
import { EgressosMockService } from '@/features/egressos/services/EgressosMockService'
import type { EtiquetasService } from '@/features/etiquetas/services/EtiquetasService'
import { EtiquetasMockService } from '@/features/etiquetas/services/EtiquetasMockService'
import type { FormulariosService } from '@/features/formularios/services/FormulariosService'
import { FormulariosMockService } from '@/features/formularios/services/FormulariosMockService'
import type { PerguntasService } from '@/features/perguntas/services/PerguntasService'
import { PerguntasMockService } from '@/features/perguntas/services/PerguntasMockService'
import type { RespostasService } from '@/features/responder/services/RespostasService'
import { ResultadosMockService } from '@/features/resultados/services/ResultadosMockService'
import type { ResultadosService } from '@/features/resultados/services/ResultadosService'
import { RespostasMockService } from '@/features/responder/services/RespostasMockService'

export interface Services {
  disparos: DisparosService
  egressos: EgressosService
  etiquetas: EtiquetasService
  formularios: FormulariosService
  perguntas: PerguntasService
  respostas: RespostasService
  resultados: ResultadosService
}

export function criarServicosMock(): Services {
  return {
    disparos: new DisparosMockService(),
    egressos: new EgressosMockService(),
    etiquetas: new EtiquetasMockService(),
    formularios: new FormulariosMockService(),
    perguntas: new PerguntasMockService(),
    respostas: new RespostasMockService(),
    resultados: new ResultadosMockService(),
  }
}
