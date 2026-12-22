import { useMutation, useQuery } from '@tanstack/react-query'
import { useServices } from '@/app/services/useServices'
import { useAtualizarCadastros } from '@/shared/hooks/useAtualizarCadastros'
import type { NovaPergunta } from '../types'

export function usePergunta(id: number | undefined) {
  const { perguntas } = useServices()

  return useQuery({
    queryKey: ['perguntas', 'edicao', id],
    queryFn: () => perguntas.obter(id!),
    enabled: id !== undefined,
    staleTime: 0,
  })
}

export function useAtualizarPergunta() {
  const { perguntas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: ({ id, dados }: { id: number; dados: NovaPergunta }) => perguntas.atualizar(id, dados),
    onSuccess: atualizarCadastros,
  })
}

export function useMudarAtivacaoPergunta() {
  const { perguntas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: ({ id, ativa }: { id: number; ativa: boolean }) => perguntas.mudarAtivacao(id, ativa),
    onSuccess: atualizarCadastros,
  })
}

export function useExcluirPergunta() {
  const { perguntas } = useServices()
  const atualizarCadastros = useAtualizarCadastros()

  return useMutation({
    mutationFn: (id: number) => perguntas.excluir(id),
    onSuccess: atualizarCadastros,
  })
}
