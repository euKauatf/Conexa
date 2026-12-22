import { rotuloTipoPergunta, TipoPergunta } from '@/domain'
import type { AtributosDoCampo } from '@/shared/components/Campo'
import { ICONE_DO_TIPO } from './iconesTipo'

const OPCOES: { valor: TipoPergunta; descricao: string }[] = [
  { valor: TipoPergunta.EscolhaUnica, descricao: 'Marca só uma opção.' },
  { valor: TipoPergunta.MultiplaEscolha, descricao: 'Marca quantas quiser.' },
  { valor: TipoPergunta.Nota, descricao: 'Dá uma nota numa escala.' },
  { valor: TipoPergunta.SimNao, descricao: 'Responde sim ou não.' },
  { valor: TipoPergunta.TextoLivre, descricao: 'Escreve com as próprias palavras.' },
]

interface SeletorTipoPerguntaProps {
  valor?: TipoPergunta
  onChange: (tipo: TipoPergunta) => void
  atributos: AtributosDoCampo
}

export function SeletorTipoPergunta({ valor, onChange, atributos }: SeletorTipoPerguntaProps) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {OPCOES.map(({ valor: opcao, descricao }) => {
        const ativo = valor === opcao
        const Icone = ICONE_DO_TIPO[opcao]
        return (
          <label
            key={opcao}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border bg-campo p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-aero-300 ${
              ativo ? 'border-aero-700 bg-aero-50' : atributos['aria-invalid'] ? 'border-perigo' : 'border-borda-forte hover:border-aero-400'
            }`}
          >
            <input
              type="radio"
              name="tipo-pergunta"
              className="sr-only"
              checked={ativo}
              onChange={() => onChange(opcao)}
              aria-describedby={atributos['aria-describedby']}
            />
            <span className={`grid size-8 shrink-0 place-items-center rounded-md ${ativo ? 'bg-aero-800 text-sobre-cor' : 'bg-papel-2 text-aero-700'}`}>
              <Icone size={16} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-aero-800">{rotuloTipoPergunta[opcao]}</span>
              <span className="mt-0.5 block text-xs text-texto-suave">{descricao}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}
