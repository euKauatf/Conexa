import { useEffect, useState } from 'react'
import type { EtiquetaOpcao, FiltroFormularios } from '../types'

const FILTRO_INICIAL: FiltroFormularios = { busca: '', status: [], disparos: 'qualquer' }

const CONSULTA_INICIAL = { filtro: FILTRO_INICIAL, pagina: 1 }

let ultimaConsulta = CONSULTA_INICIAL

export function esquecerFiltroFormularios() {
  ultimaConsulta = CONSULTA_INICIAL
}

function semEtiquetaExcluida(filtro: FiltroFormularios, etiquetas?: EtiquetaOpcao[]): FiltroFormularios {
  const excluida = filtro.idEtiqueta !== undefined && etiquetas?.every((e) => e.idEtiqueta !== filtro.idEtiqueta)
  return excluida ? { ...filtro, idEtiqueta: undefined } : filtro
}

export function useFiltroFormularios(etiquetas?: EtiquetaOpcao[]) {
  const [consulta, setConsulta] = useState(() => ultimaConsulta)

  useEffect(() => {
    ultimaConsulta = consulta
  }, [consulta])

  const filtro = semEtiquetaExcluida(consulta.filtro, etiquetas)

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
