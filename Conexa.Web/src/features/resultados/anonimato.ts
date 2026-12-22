import { MINIMO_PESSOAS_VISIVEIS, type FiltroResultado, type Protecao } from './types'

export interface Respondente {
  idEnvio: number
  idPessoa: number
  idDisparo: number
  idCurso: number
}

type Grupo = Respondente[]

interface Divisao {
  total: Grupo
  partes: Grupo[]
}

function doRecorte(respondentes: Grupo, filtro: FiltroResultado): Grupo {
  return respondentes.filter(
    (r) =>
      (filtro.idDisparo === undefined || r.idDisparo === filtro.idDisparo) &&
      (filtro.idCurso === undefined || r.idCurso === filtro.idCurso),
  )
}

export function contarPessoas(respondentes: { idPessoa: number }[]): number {
  return new Set(respondentes.map((r) => r.idPessoa)).size
}

function identificavel(grupo: Grupo): boolean {
  return grupo.length > 0 && contarPessoas(grupo) < MINIMO_PESSOAS_VISIVEIS
}

function chave(grupo: Grupo): string {
  return grupo.map((r) => r.idEnvio).join()
}

function dividirRecortes(respondentes: Grupo): Divisao[] {
  const porDisparo: FiltroResultado[] = [...new Set(respondentes.map((r) => r.idDisparo))].map((idDisparo) => ({ idDisparo }))
  const porCurso: FiltroResultado[] = [...new Set(respondentes.map((r) => r.idCurso))].map((idCurso) => ({ idCurso }))

  const dividir = (base: FiltroResultado, eixo: FiltroResultado[]): Divisao => ({
    total: doRecorte(respondentes, base),
    partes: eixo.map((parte) => doRecorte(respondentes, { ...base, ...parte })).filter((grupo) => grupo.length > 0),
  })

  return [
    ...[{}, ...porDisparo].map((base) => dividir(base, porCurso)),
    ...[{}, ...porCurso].map((base) => dividir(base, porDisparo)),
  ].filter(({ partes }) => partes.length > 1)
}

function dedutiveis(divisoes: Divisao[], ocultos: Set<string>): Set<string> {
  const conhecidos = new Set(divisoes.flatMap((d) => [d.total, ...d.partes]).map(chave).filter((c) => !ocultos.has(c)))
  let mudou = true
  while (mudou) {
    mudou = false
    for (const { total, partes } of divisoes) {
      const faltando = new Set([total, ...partes].map(chave).filter((c) => !conhecidos.has(c)))
      if (faltando.size !== 1) continue
      faltando.forEach((c) => conhecidos.add(c))
      mudou = true
    }
  }
  return conhecidos
}

function revelaAlguem({ total, partes }: Divisao, conhecidos: Set<string>): boolean {
  const pequenoConhecido = [total, ...partes].some((grupo) => identificavel(grupo) && conhecidos.has(chave(grupo)))
  const resto = partes.filter((grupo) => !conhecidos.has(chave(grupo))).flat()
  return pequenoConhecido || (conhecidos.has(chave(total)) && identificavel(resto))
}

function recortesOcultos(respondentes: Grupo): Set<string> {
  const divisoes = dividirRecortes(respondentes)
  const grupos = divisoes.flatMap((d) => [d.total, ...d.partes])
  const ocultos = new Set(grupos.filter(identificavel).map(chave))
  const menorVisivel = (candidatos: Grupo[]) =>
    candidatos.filter((grupo) => !ocultos.has(chave(grupo))).sort((a, b) => contarPessoas(a) - contarPessoas(b))[0]

  for (;;) {
    const conhecidos = dedutiveis(divisoes, ocultos)
    const reveladora = divisoes.find((divisao) => revelaAlguem(divisao, conhecidos))
    const proximo = reveladora && (menorVisivel(reveladora.partes) ?? menorVisivel(grupos))
    if (!proximo) return ocultos
    ocultos.add(chave(proximo))
  }
}

export function avaliarProtecao(respondentes: Respondente[], filtro: FiltroResultado): Protecao {
  const recorte = doRecorte(respondentes, filtro)
  if (contarPessoas(recorte) < MINIMO_PESSOAS_VISIVEIS) return 'poucasPessoas'
  return recortesOcultos(respondentes).has(chave(recorte)) ? 'diferencaReveladora' : 'nenhuma'
}
