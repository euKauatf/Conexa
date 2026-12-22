import { useState } from 'react'
import { createPortal } from 'react-dom'
import { rotuloTipoEtiqueta } from '@/domain'
import type { AtributosDoCampo } from '@/shared/components/Campo'
import { Dialogo } from '@/shared/components/Dialogo'
import { SeletorPesquisavel } from '@/shared/components/SeletorPesquisavel'
import type { EtiquetaOpcao } from '../types'
import { EtiquetaRapida } from './EtiquetaRapida'

interface SeletorDeEtiquetasProps {
  etiquetas: EtiquetaOpcao[]
  selecionadas: number[]
  onChange: (selecionadas: number[]) => void
  atributos: AtributosDoCampo
  carregando: boolean
}

export function SeletorDeEtiquetas({ etiquetas, selecionadas, onChange, atributos, carregando }: SeletorDeEtiquetasProps) {
  const [tituloNova, setTituloNova] = useState<string | null>(null)

  return (
    <>
      <SeletorPesquisavel
        atributos={atributos}
        placeholder="Pesquisar etiquetas"
        carregando={carregando}
        itens={etiquetas.map((e) => ({
          id: e.idEtiqueta,
          titulo: e.titulo,
          detalhe: `${rotuloTipoEtiqueta[e.tipo]} · ${e.nomesCursos.length ? e.nomesCursos.join(', ') : 'Todos os cursos'}`,
        }))}
        selecionados={selecionadas}
        onChange={onChange}
        criacao={{ rotulo: 'Criar etiqueta', onCriar: setTituloNova }}
      />

      {createPortal(
        <Dialogo
          aberto={tituloNova !== null}
          titulo="Nova etiqueta"
          descricao="Ela é criada e já fica marcada aqui."
          onFechar={() => setTituloNova(null)}
          estreito
        >
          <EtiquetaRapida
            tituloInicial={tituloNova ?? ''}
            onCriada={(etiqueta) => {
              onChange([...selecionadas, etiqueta.idEtiqueta])
              setTituloNova(null)
            }}
          />
        </Dialogo>,
        document.body,
      )}
    </>
  )
}
