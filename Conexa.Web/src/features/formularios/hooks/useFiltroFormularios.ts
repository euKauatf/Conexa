import { useEffect, useState } from 'react'
import type { FiltroFormularios, OpcoesFormulario } from '../types'

const FILTRO_INICIAL: FiltroFormularios = { busca: '', status: [], disparos: 'qualquer' }

const CONSULTA_INICIAL = { filtro: FILTRO_INICIAL, pagina: 1 }

let ultimaConsulta = CONSULTA_INICIAL

export function esquecerFiltroFormularios() {
  ultimaConsulta = CONSULTA_INICIAL
}

function semExcluidos(filtro: FiltroFormularios, opcoes?: OpcoesFormulario): FiltroFormularios {
  const etiquetaExcluida = filtro.idEtiqueta !== undefined && opcoes?.etiquetas.every((e) => e.idEtiqueta !== filtro.idEtiqueta)
  const perguntaExcluida = filtro.idPergunta !== undefined && opcoes?.perguntas.every((p) => p.idPergunta !== filtro.idPergunta)
  if (!etiquetaExcluida && !perguntaExcluida) return filtro
  return {
    ...filtro,
    idEtiqueta: etiquetaExcluida ? undefined : filtro.idEtiqueta,
    idPergunta: perguntaExcluida ? undefined : filtro.idPergunta,
  }
}

export function useFiltroFormularios(opcoes?: OpcoesFormulario) {
  const [consulta, setConsulta] = useState(() => ultimaConsulta)

  useEffect(() => {
    ultimaConsulta = consulta
  }, [consulta])

  const filtro = semExcluidos(consulta.filtro, opcoes)

  return {
    filtro,
    pagina: consulta.pagina,
    temFiltro: JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL),
    filtrar<K extends keyof FiltroFormularios>(campo: K, valor: FiltroFormularios[K]) {
      setConsulta((atual) => ({ filtro: { ...atual.filtro, [campo]: valor }, pagina: 1 }))
    },
    limparFiltros() {
      setConsulta(CONSULTA_INICIAL)
    },
    mudarPagina(pagina: number) {
      setConsulta((atual) => ({ ...atual, pagina }))
    },
  }
}
