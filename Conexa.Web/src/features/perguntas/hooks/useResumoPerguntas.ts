import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { FiltroPerguntas } from '../types'

export function useResumoPerguntas(filtro: FiltroPerguntas) {
  const { perguntas } = useServices()

  return useQuery({
    queryKey: ['perguntas', 'resumo', filtro],
    queryFn: () => perguntas.obterResumo(filtro),
    placeholderData: keepPreviousData,
  })
}
