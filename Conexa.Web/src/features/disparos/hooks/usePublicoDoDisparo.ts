import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { EscolhaDePublico } from '../types'

export function usePublicoDoDisparo({ idFormulario, idsEtiquetas }: EscolhaDePublico) {
  const { disparos } = useServices()
  const ids = idsEtiquetas.toSorted((a, b) => a - b)

  return useQuery({
    queryKey: ['disparos', 'publico', idFormulario ?? null, ids],
    queryFn: () => disparos.calcularPublico({ idFormulario, idsEtiquetas: ids }),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}
