import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { FiltroFormularios } from '../types'

export function useResumoFormularios(filtro: FiltroFormularios) {
  const { formularios } = useServices()

  return useQuery({
    queryKey: ['formularios', 'resumo', filtro],
    queryFn: () => formularios.obterResumo(filtro),
    placeholderData: keepPreviousData,
  })
}
