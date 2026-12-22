import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { FiltroEtiquetas } from '../types'

export function useResumoEtiquetas(filtro: FiltroEtiquetas) {
  const { etiquetas } = useServices()

  return useQuery({
    queryKey: ['etiquetas', 'resumo', filtro],
    queryFn: () => etiquetas.obterResumo(filtro),
    placeholderData: keepPreviousData,
  })
}
