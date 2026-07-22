import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const fmtIDR = (n: number) =>
  'Rp\u00a0' + (n || 0).toLocaleString('id-ID')

export const fmtForeign = (n: number, symbol = '¥') =>
  symbol + (n || 0).toLocaleString('en')

export const digitsOnly = (s: string) => s.replace(/\D/g, '')

export const groupNum = (n: number) => new Intl.NumberFormat('id-ID').format(n)

/** Posisi caret pada string terformat, tepat setelah digit ke-`n`. */
const caretAfterDigits = (formatted: string, n: number) => {
  if (n <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (formatted[i] >= '0' && formatted[i] <= '9' && ++seen === n) return i + 1
  }
  return formatted.length
}

/**
 * Memformat ulang input angka (pemisah ribuan) tanpa melempar caret ke ujung.
 *
 * Nilai terformat ditulis langsung ke DOM lalu caret dipulihkan. Render React
 * berikutnya menghasilkan string yang sama persis, sehingga React tidak menyentuh
 * node-nya dan posisi caret bertahan. Mengembalikan digit mentah untuk disimpan
 * ke state.
 */
export function reformatNumberInput(el: HTMLInputElement, maxDigits: number): string {
  const caret = el.selectionStart ?? el.value.length
  const digitsBeforeCaret = digitsOnly(el.value.slice(0, caret)).length
  const raw = digitsOnly(el.value).slice(0, maxDigits)
  const formatted = raw === '' ? '' : groupNum(Number(raw))

  el.value = formatted
  const pos = caretAfterDigits(formatted, digitsBeforeCaret)
  el.setSelectionRange(pos, pos)
  return raw
}

export const fmtDate = (d?: string | null) =>
  d
    ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(
        'id-ID',
        { day: 'numeric', month: 'short', year: 'numeric' }
      )
    : '-'
