import { useEffect, useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

const ABERTA_PELA_LISTA = { fichaAbertaPelaLista: true }

export function useFichaAberta() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [parametros, setParametros] = useSearchParams()

  const idAberto = Number(parametros.get('egresso')) || undefined
  const fechando = useRef(false)

  useEffect(() => {
    fechando.current = false
  }, [idAberto])

  return {
    idAberto,
    abrirFicha(idPessoa: number) {
      setParametros(
        (atuais) => {
          const novos = new URLSearchParams(atuais)
          novos.set('egresso', String(idPessoa))
          return novos
        },
        { state: ABERTA_PELA_LISTA },
      )
    },
    fecharFicha() {
      if (idAberto === undefined || fechando.current) return
      fechando.current = true
      if (state?.fichaAbertaPelaLista) {
        navigate(-1)
        return
      }
      setParametros(
        (atuais) => {
          const novos = new URLSearchParams(atuais)
          novos.delete('egresso')
          return novos
        },
        { replace: true },
      )
    },
  }
}
