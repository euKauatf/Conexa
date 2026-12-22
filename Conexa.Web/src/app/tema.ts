import { useState } from 'react'

const CHAVE = 'conexa:tema'

export type Tema = 'claro' | 'escuro'

function temaAtual(): Tema {
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'
}

function guardar(tema: Tema) {
  try {
    localStorage.setItem(CHAVE, tema)
  } catch {
    return
  }
}

export function useTema() {
  const [tema, setTema] = useState(temaAtual)

  function alternar() {
    const novo: Tema = tema === 'escuro' ? 'claro' : 'escuro'
    document.documentElement.dataset.tema = novo
    guardar(novo)
    setTema(novo)
  }

  return { tema, alternar }
}
