/** Strip everything that's not a digit. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "")
}

/** Format a partially-typed string as CPF (`000.000.000-00`). */
export function formatCpf(value: string): string {
  const d = digitsOnly(value).slice(0, 11)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
}

/** Format a partially-typed string as CNPJ (`00.000.000/0000-00`). */
export function formatCnpj(value: string): string {
  const d = digitsOnly(value).slice(0, 14)
  if (d.length <= 2) return d
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`
  if (d.length <= 12)
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`
}

/**
 * Heuristic: returns 1 (CPF) when there are <= 11 digits, otherwise 2 (CNPJ).
 * The Brazilian threshold is 11 digits for CPF; CNPJ has 14. The intermediate
 * range (12–13 digits) is partial CNPJ, so format as CNPJ already.
 */
export function inferDocumentType(value: string): 1 | 2 {
  return digitsOnly(value).length > 11 ? 2 : 1
}

export function formatDocument(value: string, type?: 1 | 2): string {
  const t = type ?? inferDocumentType(value)
  return t === 1 ? formatCpf(value) : formatCnpj(value)
}
