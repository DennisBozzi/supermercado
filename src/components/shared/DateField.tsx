import { useState } from "react"

import { Input } from "@/components/ui/input"

type Props = {
  /** YYYY-MM-DD or null. */
  value: string | null
  onChange: (value: string | null) => void
  id?: string
  placeholder?: string
  disabled?: boolean
}

function isoToBr(value: string | null): string {
  if (!value) return ""
  const [y, m, d] = value.split("-")
  if (!y || !m || !d) return ""
  return `${d}/${m}/${y}`
}

function brToIso(input: string): string | null {
  const m = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return null
  const dd = Number(m[1])
  const mm = Number(m[2])
  const yyyy = Number(m[3])
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || yyyy < 1900) return null
  const date = new Date(yyyy, mm - 1, dd)
  if (
    date.getFullYear() !== yyyy ||
    date.getMonth() !== mm - 1 ||
    date.getDate() !== dd
  ) {
    return null
  }
  return `${m[3]}-${m[2]}-${m[1]}`
}

function applyMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

export function DateField({
  value,
  onChange,
  id,
  placeholder = "dd/mm/aaaa",
  disabled,
}: Props) {
  const [text, setText] = useState(isoToBr(value))

  function handleChange(raw: string) {
    const masked = applyMask(raw)
    setText(masked)
    if (masked === "") {
      onChange(null)
      return
    }
    const iso = brToIso(masked)
    if (iso) onChange(iso)
  }

  return (
    <Input
      id={id}
      value={text}
      placeholder={placeholder}
      disabled={disabled}
      inputMode="numeric"
      autoComplete="off"
      maxLength={10}
      onChange={(e) => handleChange(e.target.value)}
    />
  )
}
