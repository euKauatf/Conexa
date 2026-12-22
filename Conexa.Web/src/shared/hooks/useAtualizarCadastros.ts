import { useQueryClient } from '@tanstack/react-query'

const CADASTROS = ['etiquetas', 'perguntas', 'formularios', 'egressos', 'disparos', 'resultados']

export function useAtualizarCadastros() {
  const queryClient = useQueryClient()
  return () => Promise.all(CADASTROS.map((chave) => queryClient.invalidateQueries({ queryKey: [chave] })))
}
