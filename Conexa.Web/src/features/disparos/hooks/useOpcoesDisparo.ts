import { useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'

export function useOpcoesDisparo() {
  const { disparos } = useServices()

  return useQuery({
    queryKey: ['disparos', 'opcoes'],
    queryFn: () => disparos.obterOpcoes(),
    staleTime: 0,
  })
}
