export const PRAZOS_SUGERIDOS = [7, 15, 30]
export const PRAZO_PADRAO = 15
export const PRAZO_MAXIMO = 365

const formatoPrazo = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export function diaDaqui(dias: number): string {
  const data = new Date()
  data.setDate(data.getDate() + dias)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function fimDoDia(prazo: string): Date {
  return new Date(`${prazo}T23:59:00`)
}

export function descreverPrazo(data: Date): string {
  return formatoPrazo.format(data)
}
