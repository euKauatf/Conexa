import { useMutation } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import { useAtualizarCadastros } from '@/shared/hooks/useAtualizarCadastros'
import type { NovoDisparo } from '../types'

export function useCriarDisparo() {
  const { disparos } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: (dados: NovoDisparo) => disparos.criar(dados),
    onSuccess: atualizarCadastros,
  })
}
