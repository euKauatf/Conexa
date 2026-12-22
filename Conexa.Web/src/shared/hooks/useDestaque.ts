import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

export interface Destaque {
  idDestaque: number
  rotulo: string
  mensagem?: string
}

function lerDestaque(state: unknown): Destaque | undefined {
  const destaque = state as Partial<Destaque> | null
  if (!destaque || destaque.idDestaque === undefined) return undefined
  return { idDestaque: destaque.idDestaque, rotulo: destaque.rotulo ?? 'Nova', mensagem: destaque.mensagem }
}

export function useDestaque(): Destaque | undefined {
  const { state, pathname, search, hash } = useLocation()
  const navigate = useNavigate()
  const [destaque] = useState(() => lerDestaque(state))

  useEffect(() => {
    if (lerDestaque(state)) navigate({ pathname, search, hash }, { replace: true, state: null })
  }, [state, pathname, search, hash, navigate])

  return destaque
}
