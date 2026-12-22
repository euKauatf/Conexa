export interface IntervaloDeDatas {
  de?: string
  ate?: string
}

function diaLocal(iso: string): string {
  const data = new Date(iso)
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${data.getFullYear()}-${mes}-${dia}`
}

export function dentroDoIntervalo(iso: string | undefined, intervalo: IntervaloDeDatas | undefined): boolean {
  if (!intervalo) return true
  if (!iso) return false
  const dia = diaLocal(iso)
  return (!intervalo.de || dia >= intervalo.de) && (!intervalo.ate || dia <= intervalo.ate)
}
