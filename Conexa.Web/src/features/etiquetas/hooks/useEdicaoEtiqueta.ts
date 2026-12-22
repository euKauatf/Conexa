import { useMutation, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import { useAtualizarCadastros } from '@/shared/hooks/useAtualizarCadastros'
import type { NovaEtiqueta } from '../types'

export function useEtiqueta(id: number | undefined) {
  const { etiquetas } = useServices()

  return useQuery({
    queryKey: ['etiquetas', 'edicao', id],
    queryFn: () => etiquetas.obter(id!),
    enabled: id !== undefined,
    staleTime: 0,
    gcTime: 0,
  })
}

export function useAtualizarEtiqueta() {
  const { etiquetas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: NovaEtiqueta }) => etiquetas.atualizar(id, dados),
    onSuccess: atualizarCadastros,
  })
}

export function useExcluirEtiqueta() {
  const { etiquetas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: (id: number) => etiquetas.excluir(id),
    onSuccess: atualizarCadastros,
  })
}
