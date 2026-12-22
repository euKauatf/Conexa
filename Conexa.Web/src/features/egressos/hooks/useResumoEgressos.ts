import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { FiltroEgressos } from '../types'

export function useResumoEgressos(filtro: FiltroEgressos) {
  const { egressos } = useServices()

  return useQuery({
    queryKey: ['egressos', 'resumo', filtro],
    queryFn: () => egressos.obterResumo(filtro),
    placeholderData: keepPreviousData,
  })
}
