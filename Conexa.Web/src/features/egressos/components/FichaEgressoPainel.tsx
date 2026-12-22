import type { ReactNode } from 'react'
import { Mail, Phone, ShieldCheck } from 'lucide-react'
import { rotuloEscolaridade, rotuloStatusEnvio, rotuloTurno, rotuloUnidade, StatusEnvio } from '@/domain'
import { EtiquetaVisual } from '@/features/etiquetas/components/EtiquetaVisual'
import { PainelLateral } from '@/shared/components/PainelLateral'
import { useFichaEgresso } from '../hooks/useFichaEgresso'
import type { EnvioDoEgresso } from '../types'
import { ContatoBadge } from './ContatoBadge'
import { LinkDeResposta } from './LinkDeResposta'
import { SituacaoBadge } from './SituacaoBadge'

const formatoData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })

function formatarData(iso: string) {
  return formatoData.format(new Date(iso)).replaceAll(' de ', ' ').replace('.', '')
}

function descreverEnvio({ status, dataEnvio }: EnvioDoEgresso) {
  if (dataEnvio) return `Enviado em ${formatarData(dataEnvio)}`
  return status === StatusEnvio.Pendente ? 'Ainda não foi enviado' : 'Não chegou ao egresso'
}

const COR_STATUS: Record<StatusEnvio, string> = {
  [StatusEnvio.Pendente]: 'bg-neutro-fundo text-neutro',
  [StatusEnvio.Enviado]: 'bg-alerta-fundo text-alerta',
  [StatusEnvio.Falhou]: 'bg-perigo-fundo text-perigo',
  [StatusEnvio.Respondido]: 'bg-ok-fundo text-ok',
}

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="border-b border-dashed border-borda-forte pb-5 last:border-0 last:pb-0">
      <h3 className="mb-3 text-xs font-semibold text-texto">{titulo}</h3>
      {children}
    </section>
  )
}

function Dado({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-texto-suave">{rotulo}</dt>
      <dd className="mt-0.5 text-sm text-texto">{children}</dd>
    </div>
  )
}

function Envio({ envio }: { envio: EnvioDoEgresso }) {
  return (
    <li className="relative pl-5">
      <span className="absolute top-1.5 left-0 size-2.5 rounded-full border-2 border-aero-400 bg-papel" aria-hidden="true" />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-sm font-medium text-aero-800">{envio.formulario}</p>
        <span className={`rounded-md px-2 py-0.5 text-mini font-medium ${COR_STATUS[envio.status]}`}>{rotuloStatusEnvio[envio.status]}</span>
      </div>
      <p className="text-xs text-texto-suave">{envio.disparo}</p>
      <p className="mt-1 text-xs text-texto-suave">
        {descreverEnvio(envio)}
        {envio.dataResposta && ` · respondeu em ${formatarData(envio.dataResposta)}`}
        {envio.status === StatusEnvio.Enviado && ` · prazo ${formatarData(envio.dataLimite)}`}
      </p>
      {envio.status !== StatusEnvio.Respondido && new Date(envio.dataLimite) > new Date() && <LinkDeResposta codigo={envio.codigo} />}
    </li>
  )
}

interface FichaEgressoPainelProps {
  idPessoa?: number
  onFechar: () => void
}

export function FichaEgressoPainel({ idPessoa, onFechar }: FichaEgressoPainelProps) {
  const { data: ficha, isPending, isError, refetch } = useFichaEgresso(idPessoa)

  const cabecalho = ficha ? (
    <div>
      <p className="text-xs font-semibold text-texto">Ficha do egresso</p>
      <h2 className="mt-1 text-xl leading-tight font-semibold text-aero-800">{ficha.nome}</h2>
      <p className="text-xs text-texto-suave tabular-nums">Matrícula {ficha.matricula}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        <SituacaoBadge situacao={ficha.situacao} />
        <ContatoBadge contato={ficha.contato} />
      </div>
    </div>
  ) : (
    <p className="text-xs font-semibold text-texto">Ficha do egresso</p>
  )

  return (
    <PainelLateral aberto={idPessoa !== undefined} rotulo={ficha ? `Ficha de ${ficha.nome}` : 'Ficha do egresso'} onFechar={onFechar} cabecalho={cabecalho}>
      {isPending && (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-papel-3" style={{ width: `${90 - i * 12}%` }} />
          ))}
        </div>
      )}

      {isError && !ficha && (
        <p className="rounded-lg bg-perigo-fundo px-4 py-3 text-sm text-perigo">
          Não foi possível carregar a ficha.{' '}
          <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold underline">
            Tentar de novo
          </button>
        </p>
      )}

      {ficha === null && <p className="text-sm text-texto-suave">Egresso não encontrado.</p>}

      {ficha && (
        <div className="space-y-5">
          <Bloco titulo="Contato">
            <div className="space-y-2">
              <a href={`mailto:${ficha.email}`} className="flex items-center gap-2 text-sm text-aero-700 underline-offset-2 hover:underline">
                <Mail size={15} aria-hidden="true" />
                {ficha.email}
              </a>
              <a href={`tel:${ficha.telefone.replace(/\D/g, '')}`} className="flex items-center gap-2 text-sm text-aero-700 underline-offset-2 hover:underline">
                <Phone size={15} aria-hidden="true" />
                {ficha.telefone}
              </a>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-mini text-texto-suave">
              <ShieldCheck size={13} className="mt-px shrink-0" aria-hidden="true" />
              Dados pessoais protegidos pela LGPD. Use só para ações do Marketing UGB.
            </p>
          </Bloco>

          <Bloco titulo="Curso">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div className="col-span-2">
                <Dado rotulo="Curso">{ficha.curso.nome}</Dado>
              </div>
              <Dado rotulo="Escolaridade">{rotuloEscolaridade[ficha.curso.escolaridade]}</Dado>
              <Dado rotulo="Unidade">{rotuloUnidade[ficha.curso.unidade]}</Dado>
              <Dado rotulo="Turno">{rotuloTurno[ficha.curso.turno]}</Dado>
              <Dado rotulo="Turma">
                <span className="tabular-nums">{ficha.turma.periodoLetivo}</span> · {ficha.turma.periodo}º período
              </Dado>
            </dl>
          </Bloco>

          <Bloco titulo="Etiquetas em que se encaixa">
            {ficha.etiquetas.length ? (
              <div className="flex flex-wrap gap-1.5">
                {ficha.etiquetas.map((e) => (
                  <EtiquetaVisual key={e.idEtiqueta} titulo={e.titulo} cor={e.cor} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-texto-suave">Nenhuma etiqueta pega este egresso.</p>
            )}
            <p className="mt-2 text-mini text-texto-suave">Calculado pelas regras de cada etiqueta: curso, período e situação.</p>
          </Bloco>

          <Bloco titulo="Formulários recebidos">
            {ficha.envios.length ? (
              <ol className="space-y-4 border-l border-dashed border-borda-forte pl-0 [&>li]:-ml-[5px]">
                {ficha.envios.map((envio) => (
                  <Envio key={envio.idEnvio} envio={envio} />
                ))}
              </ol>
            ) : (
              <p className="text-sm text-texto-suave">Ainda não recebeu nenhum formulário.</p>
            )}
          </Bloco>
        </div>
      )}
    </PainelLateral>
  )
}
