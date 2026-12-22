import type { CSSProperties } from 'react'
import { ShieldCheck } from 'lucide-react'
import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import { TextoRico } from '@/shared/components/TextoRico'
import { explicacaoDaProtecao, media, percentual, rotuloDaContagem } from '../formatos'
import type { ResultadoPergunta } from '../types'
import { BarrasDeContagem } from './BarrasDeContagem'
import { ComentariosLivres } from './ComentariosLivres'

interface CartaoDoResultadoProps {
  pergunta: ResultadoPergunta
  numero: number
  respostas: number
}

export function CartaoDoResultado({ pergunta, numero, respostas }: CartaoDoResultadoProps) {
  const textoLivre = pergunta.tipo === TipoPergunta.TextoLivre

  function corpo() {
    if (pergunta.respondidas === 0) return <p className="text-sm text-texto-suave">Ninguém respondeu esta pergunta neste recorte.</p>
    if (pergunta.protecao !== 'nenhuma') {
      return (
        <p className="flex items-start gap-2 text-sm text-texto-suave">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
          <span>
            <strong className="font-medium text-texto">Resultado oculto.</strong> {explicacaoDaProtecao[pergunta.protecao]}
          </span>
        </p>
      )
    }
    if (textoLivre) return <ComentariosLivres textos={pergunta.textos} />

    return (
      <div className="space-y-4">
        {pergunta.media !== undefined && pergunta.escala && (
          <p className="flex items-baseline gap-2">
            <span className="text-[2rem] leading-none font-semibold tracking-tight text-aero-800 tabular-nums">{media(pergunta.media)}</span>
            <span className="text-sm text-texto-suave">
              de média, numa escala de {pergunta.escala.minimo} a {pergunta.escala.maximo}
            </span>
          </p>
        )}
        <BarrasDeContagem
          contagens={pergunta.contagens}
          total={pergunta.respondidas}
          rotulo={(contagem, indice) => rotuloDaContagem(pergunta, contagem.rotulo, indice)}
        />
        {pergunta.tipo === TipoPergunta.MultiplaEscolha && (
          <p className="text-xs text-texto-suave">Cada pessoa pode marcar mais de uma opção, então a soma pode passar de 100%.</p>
        )}
      </div>
    )
  }

  return (
    <section
      className={`entrar rounded-lg border border-borda bg-ficha shadow-cartao ${textoLivre ? 'xl:col-span-2' : ''}`}
      style={{ '--ordem': numero } as CSSProperties}
      aria-labelledby={`resultado-${pergunta.idPergunta}`}
    >
      <header className="flex items-start gap-3 border-b border-borda px-6 pt-5 pb-4">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-(--secao-media) text-sm font-semibold text-tinta">
          {numero}
        </span>
        <div className="min-w-0">
          <h2 id={`resultado-${pergunta.idPergunta}`} className="leading-snug font-semibold text-aero-800">
            <TextoRico texto={pergunta.texto} />
          </h2>
          <p className="mt-1 text-xs text-texto-suave">
            {rotuloTipoPergunta[pergunta.tipo]} · respondida em {pergunta.respondidas} de {respostas} envios
            {!pergunta.obrigatoria && ` (${percentual(pergunta.respondidas, respostas)})`}
          </p>
        </div>
      </header>
      <div className="px-6 py-5">{corpo()}</div>
    </section>
  )
}
