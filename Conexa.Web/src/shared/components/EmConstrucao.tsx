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
          <div className="recado w-80 px-6 py-7 text-center">
            <p className="font-semibold text-aero-800">Esta folha ainda está em branco.</p>
            <p className="mt-2 text-sm text-texto-suave">Vamos preenchê-la nas próximas etapas.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
