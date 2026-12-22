import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import type { RespostaDoEgresso } from '../types'

export function useLinkDeResposta(codigo: string) {
  const { respostas } = useServices()

  return useQuery({
    queryKey: ['responder', codigo],
    queryFn: () => respostas.abrirLink(codigo),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}

export function useEnviarRespostas(codigo: string) {
  const { respostas } = useServices()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (lista: RespostaDoEgresso[]) => respostas.enviar(codigo, lista),
    onSuccess: () => Promise.all(['egressos', 'formularios'].map((chave) => queryClient.invalidateQueries({ queryKey: [chave] }))),
  })
}
