import { useMutation } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import { useAtualizarCadastros } from '@/shared/hooks/useAtualizarCadastros'
import type { NovaEtiqueta } from '../types'

export function useCriarEtiqueta() {
  const { etiquetas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: (dados: NovaEtiqueta) => etiquetas.criar(dados),
    onSuccess: atualizarCadastros,
  })
}
