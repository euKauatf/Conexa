import { useEffect, useState } from 'react'
import type { EtiquetaDoEgresso, FiltroEgressos } from '../types'

const FILTRO_INICIAL: FiltroEgressos = { busca: '', situacoes: [] }

let ultimaConsulta = { filtro: FILTRO_INICIAL, pagina: 1 }

function semEtiquetaExcluida(filtro: FiltroEgressos, etiquetas?: EtiquetaDoEgresso[]): FiltroEgressos {
  const excluida = filtro.idEtiqueta !== undefined && etiquetas?.every((e) => e.idEtiqueta !== filtro.idEtiqueta)
  return excluida ? { ...filtro, idEtiqueta: undefined } : filtro
}

export function useFiltroEgressos(etiquetas?: EtiquetaDoEgresso[]) {
  const [consulta, setConsulta] = useState(() => ultimaConsulta)

  useEffect(() => {
    ultimaConsulta = consulta
  }, [consulta])

  const filtro = semEtiquetaExcluida(consulta.filtro, etiquetas)

  return {
    filtro,
    pagina: consulta.pagina,
    temFiltro: JSON.stringify(filtro) !== JSON.stringify(FILTRO_INICIAL),
    filtrar<K extends keyof FiltroEgressos>(campo: K, valor: FiltroEgressos[K]) {
      setConsulta((atual) => ({ filtro: { ...atual.filtro, [campo]: valor }, pagina: 1 }))
    },
    limparFiltros() {
      setConsulta({ filtro: FILTRO_INICIAL, pagina: 1 })
    },
    mudarPagina(pagina: number) {
      setConsulta((atual) => ({ ...atual, pagina }))
    },
  }
}
