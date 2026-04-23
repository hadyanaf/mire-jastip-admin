import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const fmtIDR = (n: number) =>
  'Rp\u00a0' + (n || 0).toLocaleString('id-ID')

export const fmtForeign = (n: number, symbol = '¥') =>
  symbol + (n || 0).toLocaleString('en')

export const fmtDate = (d?: string | null) =>
  d
    ? new Date(d + (d.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(
        'id-ID',
        { day: 'numeric', month: 'short', year: 'numeric' }
      )
    : '-'
