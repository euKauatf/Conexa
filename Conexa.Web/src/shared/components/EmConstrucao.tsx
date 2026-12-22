import { CabecalhoDaPagina } from './CabecalhoDaPagina'

interface EmConstrucaoProps {
  titulo: string
}

export function EmConstrucao({ titulo }: EmConstrucaoProps) {
  return (
    <section>
      <CabecalhoDaPagina titulo={titulo} rotulo="Em preparação" />

      <div className="mt-12 flex justify-center">
        <div className="entrar">
          <div className="fita post-it w-80 rotate-1 px-6 pt-8 pb-7 text-center">
            <p className="font-medium text-tinta">Esta folha ainda está em branco.</p>
            <p className="mt-2 text-sm text-tinta/80">Vamos preenchê-la nas próximas etapas.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
