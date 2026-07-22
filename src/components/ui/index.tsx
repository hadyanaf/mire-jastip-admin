'use client'

import React from 'react'
import { cn, groupNum, reformatNumberInput } from '@/lib/utils'

// ─── Badge ─────────────────────────────────────────────────────────────────────
const BADGE_VARIANTS = {
  default:  'bg-gray-100 text-gray-600',
  primary:  'bg-indigo-100 text-indigo-700',
  success:  'bg-emerald-100 text-emerald-700',
  warning:  'bg-amber-100 text-amber-700',
  danger:   'bg-red-100 text-red-700',
  info:     'bg-sky-100 text-sky-700',
  dark:     'bg-gray-800 text-gray-100',
  purple:   'bg-violet-100 text-violet-700',
}

type BadgeVariant = keyof typeof BADGE_VARIANTS

export function Badge({ children, variant = 'default', className }: {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold',
      BADGE_VARIANTS[variant],
      className
    )}>
      {children}
    </span>
  )
}

// ─── Btn ──────────────────────────────────────────────────────────────────────
const BTN_VARIANTS = {
  primary:   'bg-[#4845D2] hover:bg-[#3c39b8] text-white shadow-sm shadow-indigo-200',
  secondary: 'bg-white border border-gray-200 hover:bg-gray-50 text-gray-700',
  danger:    'bg-red-600 hover:bg-red-700 text-white',
  warning:   'bg-orange-500 hover:bg-orange-600 text-white',
  ghost:     'hover:bg-gray-100 text-gray-600',
  success:   'bg-emerald-600 hover:bg-emerald-700 text-white',
  outline:   'border border-[#4845D2] text-[#4845D2] hover:bg-indigo-50',
}
const BTN_SIZES = {
  xs: 'px-2.5 py-1 text-xs gap-1',
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-sm gap-2',
}

type BtnVariant = keyof typeof BTN_VARIANTS
type BtnSize = keyof typeof BTN_SIZES

export function Btn({ children, variant = 'primary', size = 'md', className, onClick, disabled, type = 'button', icon }: {
  children?: React.ReactNode
  variant?: BtnVariant
  size?: BtnSize
  className?: string
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  icon?: React.ReactNode
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0',
        BTN_VARIANTS[variant],
        BTN_SIZES[size],
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className, onClick, padding = true }: {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  padding?: boolean
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl border border-gray-100 shadow-sm',
        padding && 'p-5',
        onClick && 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-150',
        className
      )}
    >
      {children}
    </div>
  )
}

// ─── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, value, onChange, placeholder, type = 'text', className, required, readOnly, min, step }: {
  label?: string
  value?: string | number
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  className?: string
  required?: boolean
  readOnly?: boolean
  min?: string
  step?: string
}) {
  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Reformat + pulihkan caret dulu, baru teruskan digit mentahnya ke parent.
    const numericOnly = reformatNumberInput(e.target, 7)
    const newEvent = {
      ...e,
      target: { ...e.target, value: numericOnly }
    } as React.ChangeEvent<HTMLInputElement>
    onChange?.(newEvent)
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <input
        type={type === 'number' ? 'text' : type}
        inputMode={type === 'number' ? 'numeric' : undefined}
        value={type === 'number' && value !== '' && value !== undefined ? groupNum(Number(value)) : value}
        onChange={type === 'number' ? handleNumberChange : onChange}
        placeholder={placeholder}
        required={required}
        readOnly={readOnly}
        min={min}
        step={step}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] transition bg-white read-only:bg-gray-50 read-only:text-gray-500"
      />
    </div>
  )
}

// ─── SelectInput ──────────────────────────────────────────────────────────────
export function SelectInput({ label, value, onChange, options, className, required }: {
  label?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void
  options: { value: string; label: string }[]
  className?: string
  required?: boolean
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label className="text-sm font-medium text-gray-700">
          {label}{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        required={required}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] bg-white"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
export function Textarea({ label, value, onChange, placeholder, rows = 3, className }: {
  label?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  placeholder?: string
  rows?: number
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] resize-none"
      />
    </div>
  )
}

// ─── Modal ─────────────────────────────────────────────────────────────────────
const MODAL_SIZES = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' }

export function Modal({ open, onClose, title, children, footer, size = 'md' }: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
  size?: keyof typeof MODAL_SIZES
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className={cn('relative bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-h-[92vh] flex flex-col', MODAL_SIZES[size])}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors">
            <Icon n="close" size={18} />
          </button>
        </div>
        <div className="overflow-y-auto p-5 flex-1">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100 shrink-0">{footer}</div>}
      </div>
    </div>
  )
}

// ─── Avatar ────────────────────────────────────────────────────────────────────
const PALETTES = ['bg-indigo-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-sky-500', 'bg-pink-500', 'bg-teal-500']
const AVATAR_SIZES = { xs: 'w-6 h-6 text-[10px]', sm: 'w-8 h-8 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-11 h-11 text-base', xl: 'w-14 h-14 text-lg' }
type AvatarSize = keyof typeof AVATAR_SIZES

export function Avatar({ name, size = 'md' }: { name?: string; size?: AvatarSize }) {
  const initials = (name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const color = PALETTES[(name || '').charCodeAt(0) % PALETTES.length]
  return (
    <div className={cn(color, AVATAR_SIZES[size], 'rounded-full flex items-center justify-center text-white font-bold shrink-0')}>
      {initials}
    </div>
  )
}

// ─── SearchInput ──────────────────────────────────────────────────────────────
export function SearchInput({ value, onChange, placeholder = 'Cari...' }: {
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
}) {
  return (
    <div className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] bg-white transition"
      />
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, desc, action }: {
  icon?: string
  title: string
  desc?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center gap-2">
      <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl mb-1">{icon || '📭'}</div>
      <div className="font-semibold text-gray-800">{title}</div>
      {desc && <div className="text-sm text-gray-500 max-w-xs">{desc}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, accent, icon }: {
  label: string
  value: string | number
  sub?: string
  accent?: string
  icon?: string
}) {
  return (
    <Card className="flex flex-col gap-1">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        {icon && <span className={cn('w-8 h-8 rounded-xl flex items-center justify-center text-base', accent || 'bg-indigo-50 text-indigo-500')}>{icon}</span>}
      </div>
      <div className="text-[clamp(1rem,4.5vw,1.5rem)] font-bold text-gray-900 mt-1 leading-tight break-words">{value}</div>
      {sub && <div className="text-xs text-gray-400">{sub}</div>}
    </Card>
  )
}

// ─── Divider ──────────────────────────────────────────────────────────────────
export function Divider() {
  return <div className="border-t border-gray-100 my-4" />
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }: {
  checked: boolean
  onChange: (v: boolean) => void
  label?: string
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <div
        className={cn('relative w-10 h-6 rounded-full transition-colors', checked ? 'bg-[#4845D2]' : 'bg-gray-200')}
        onClick={() => onChange(!checked)}
      >
        <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all', checked ? 'left-5' : 'left-1')} />
      </div>
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
    </label>
  )
}

// ─── Status badges ─────────────────────────────────────────────────────────────
export function DraftBadge() {
  return <Badge variant="dark">Draft</Badge>
}

export function SellerBadge({ status }: { status: string }) {
  return (
    <Badge variant={status === 'PURCHASED' ? 'success' : 'warning'}>
      {status === 'PURCHASED' ? '✓ Dibeli' : '⏳ Belum Beli'}
    </Badge>
  )
}

export function PaymentBadge({ status }: { status: string }) {
  const map: Record<string, [BadgeVariant, string]> = {
    PAID:    ['success', '✓ Lunas'],
    DP:      ['info', 'DP'],
    PENDING: ['danger', 'Belum Bayar'],
  }
  const [v, label] = map[status] ?? ['default', status]
  return <Badge variant={v}>{label}</Badge>
}

// ─── Icon ─────────────────────────────────────────────────────────────────────
const PATHS: Record<string, string> = {
  home:      'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  grid:      'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  package:   'M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12',
  users:     'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  trending:  'M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6',
  settings:  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  logout:    'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  plus:      'M12 5v14 M5 12h14',
  search:    'M21 21l-4.35-4.35 M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  download:  'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  chevdown:  'M6 9l6 6 6-6',
  chevright: 'M9 18l6-6-6-6',
  chevleft:  'M15 18l-6-6 6-6',
  filter:    'M22 3H2l8 9.46V19l4 2v-8.54L22 3z',
  edit:      'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
  trash:     'M3 6h18 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  check:     'M20 6L9 17l-5-5',
  close:     'M18 6L6 18 M6 6l12 12',
  camera:    'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  plane:     'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z',
  wallet:    'M21 12V7H5a2 2 0 0 1 0-4h14v4 M3 5v14a2 2 0 0 0 2 2h16v-5 M18 12a2 2 0 0 0 0 4h3v-4z',
  chart:     'M18 20V10 M12 20V4 M6 20v-6',
  info:      'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01',
  refresh:   'M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  lock:      'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4',
  more:      'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  user:      'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  phone:     'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.95 12 19.79 19.79 0 0 1 1.92 3.38 2 2 0 0 1 3.89 1.21H6.9a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  instagram: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01 M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z',
  mappin:    'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  note:      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  swap:      'M7 16V4m0 0L3 8m4-4l4 4 M17 8v12m0 0l4-4m-4 4l-4-4',
  menu:      'M3 12h18 M3 6h18 M3 18h18',
}

export function Icon({ n, size = 18, className }: { n: string; size?: number; className?: string }) {
  const pathStr = PATHS[n] || ''
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {pathStr.split(' M').map((d, i) => (
        <path key={i} d={(i === 0 ? '' : 'M') + d} />
      ))}
    </svg>
  )
}

// ─── Toast ─────────────────────────────────────────────────────────────────────
export function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div className={cn(
      'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-gray-900 text-white text-sm font-medium px-4 py-3 rounded-2xl shadow-2xl transition-all duration-300',
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
    )}>
      <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
        <Icon n="check" size={12} className="text-white" />
      </span>
      {message}
    </div>
  )
}
