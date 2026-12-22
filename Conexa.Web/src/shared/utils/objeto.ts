export function iguais<T>(a: T, b: T): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function semChave<T extends object>(objeto: T, chave: keyof T): T {
  const copia = { ...objeto }
  delete copia[chave]
  return copia
}
