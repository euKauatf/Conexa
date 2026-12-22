import { TipoPergunta } from '@/domain'
import { normalizar } from '@/shared/utils/texto'
import { MINIMO_PESSOAS_VISIVEIS, type Protecao, type ResultadoPergunta } from './types'

const formatoPercentual = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })
const formatoMedia = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export function percentual(parte: number, total: number): string {
  return formatoPercentual.format(total ? parte / total : 0)
}

export function media(valor: number): string {
  return formatoMedia.format(valor)
}

export const explicacaoDaProtecao: Record<Exclude<Protecao, 'nenhuma'>, string> = {
  poucasPessoas: `Menos de ${MINIMO_PESSOAS_VISIVEIS} pessoas responderam, e daria para deduzir quem respondeu o quê.`,
  diferencaReveladora: 'Comparando com os outros recortes, daria para deduzir as respostas de um grupo muito pequeno.',
}

export function descreverRespostas(respostas: number, pessoas: number): string {
  const total = `${respostas} ${respostas === 1 ? 'resposta' : 'respostas'}`
  return pessoas === respostas ? total : `${total} de ${pessoas} ${pessoas === 1 ? 'pessoa' : 'pessoas'}`
}

function dataLocal(data: Date): string {
  return [data.getFullYear(), data.getMonth() + 1, data.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}

export function rotuloDaContagem(pergunta: ResultadoPergunta, rotulo: string, indice: number): string {
  if (pergunta.tipo !== TipoPergunta.Nota || !pergunta.escala) return rotulo
  if (indice === 0 && pergunta.escala.rotuloMinimo) return `${rotulo} · ${pergunta.escala.rotuloMinimo}`
  if (indice === pergunta.contagens.length - 1 && pergunta.escala.rotuloMaximo) return `${rotulo} · ${pergunta.escala.rotuloMaximo}`
  return rotulo
}

export function nomeDoArquivo(prefixo: string, titulo: string): string {
  const slug = normalizar(titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${prefixo}-${slug}-${dataLocal(new Date())}.csv`
}
