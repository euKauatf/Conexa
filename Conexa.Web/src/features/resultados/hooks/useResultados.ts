import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { FiltroResultado } from '../types'

export function useListaDeResultados() {
  const { resultados } = useServices()
  return useQuery({ queryKey: ['resultados'], queryFn: () => resultados.listar(), staleTime: 0 })
}

export function useResultadoFormulario(idFormulario: number, filtro: FiltroResultado) {
  const { resultados } = useServices()
  return useQuery({
    queryKey: ['resultados', idFormulario, filtro],
    queryFn: () => resultados.obter(idFormulario, filtro),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function useRespostasAnonimas(idFormulario: number) {
  const { resultados } = useServices()
  return useMutation({ mutationFn: (filtro: FiltroResultado) => resultados.respostasAnonimas(idFormulario, filtro) })
}
