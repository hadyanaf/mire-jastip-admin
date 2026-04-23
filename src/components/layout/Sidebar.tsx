'use client'

import { useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAppStore } from '@/stores/app-store'
import { Icon } from '@/components/ui'
import { cn } from '@/lib/utils'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', href: '/dashboard' },
  { id: 'batches', label: 'Trip & Batch', icon: 'plane', href: '/batches' },
  { id: 'orders', label: 'Pesanan', icon: 'package', href: '/orders' },
  { id: 'customers', label: 'Pelanggan', icon: 'users', href: '/customers' },
  { id: 'profit', label: 'Profit', icon: 'trending', href: '/profit' },
  { id: 'export', label: 'Export CSV', icon: 'download', href: '/export' },
  { id: 'settings', label: 'Informasi', icon: 'info', href: '/settings' },
]

export function Sidebar({ activePage, onNavigate, collapsed, onCollapseToggle, mobileOpen, onMobileClose }: {
  activePage: string
  onNavigate: (href: string) => void
  collapsed: boolean
  onCollapseToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}) {
  const batches = useAppStore(s => s.batches)
  const activeBatchId = useAppStore(s => s.activeBatchId)
  const setActiveBatchId = useAppStore(s => s.setActiveBatchId)
  const activeBatch = useAppStore(s => s.batches.find(b => b.batchId === s.activeBatchId))
  const handleLogout = () => signOut(auth).catch(console.error)
  const [batchOpen, setBatchOpen] = useState(false)

  function handleNav(href: string) {
    onNavigate(href)
    onMobileClose()
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full z-30 flex flex-col transition-all duration-300',
        // Mobile: slide in/out as drawer overlay
        mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        // Width: always w-60 on mobile; desktop can collapse to w-16
        'w-60',
        collapsed && 'md:w-16',
      )}
      style={{ background: '#12152A' }}
    >
      {/* Logo + collapse/close buttons */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-white/10 shrink-0 overflow-hidden',
        collapsed && 'md:justify-center md:gap-0 md:px-2',
      )}>
        <div className="w-8 h-8 rounded-xl bg-[#4845D2] flex items-center justify-center shrink-0">
          <Icon n="plane" size={16} className="text-white" />
        </div>
        <div className={cn('flex-1 min-w-0', collapsed && 'md:hidden')}>
          <div className="text-white font-bold text-sm leading-tight">Mire Jastip</div>
          <div className="text-white/40 text-xs">Admin Panel</div>
        </div>
        {/* Desktop collapse toggle */}
        <button
          onClick={onCollapseToggle}
          className="hidden md:flex items-center justify-center w-5 h-5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Icon n={collapsed ? 'chevright' : 'chevleft'} size={12} />
        </button>
        {/* Mobile close button */}
        <button
          onClick={onMobileClose}
          className="md:hidden flex items-center justify-center w-6 h-6 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          aria-label="Close menu"
        >
          <Icon n="close" size={14} />
        </button>
      </div>

      {/* Batch Switcher — hidden on desktop when collapsed */}
      <div className={cn('border-b border-white/10 shrink-0', collapsed && 'md:hidden')}>
        <div className="px-3 py-3">
          <div className="text-white/40 text-xs font-medium uppercase tracking-wider mb-2 px-1">Batch Aktif</div>
          <button
            onClick={() => setBatchOpen(o => !o)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-semibold truncate">{activeBatch?.name || 'Pilih Batch'}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={cn('w-1.5 h-1.5 rounded-full', activeBatch?.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-gray-400')} />
                <span className="text-white/50 text-xs">{activeBatch?.status || '—'}</span>
              </div>
            </div>
            <Icon n="swap" size={14} className="text-white/40 shrink-0" />
          </button>
          {batchOpen && (
            <div className="mt-1 rounded-xl overflow-hidden border border-white/10">
              {batches.map(b => (
                <button
                  key={b.batchId}
                  onClick={() => { setActiveBatchId(b.batchId); setBatchOpen(false) }}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors',
                    b.batchId === activeBatchId ? 'bg-[#4845D2]' : 'bg-white/5 hover:bg-white/10'
                  )}
                >
                  <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', b.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-gray-500')} />
                  <span className="text-white text-xs truncate">{b.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 flex flex-col gap-0.5 overflow-y-auto">
        {NAV.map(item => {
          const active = activePage === item.id
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.href)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left w-full',
                active ? 'bg-[#4845D2] text-white' : 'text-white/60 hover:text-white hover:bg-white/10',
                collapsed && 'md:justify-center',
              )}
            >
              <Icon n={item.icon} size={18} className="shrink-0" />
              <span className={cn('text-sm font-medium', collapsed && 'md:hidden')}>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4 flex flex-col gap-1 shrink-0 border-t border-white/10 pt-3">
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/50 hover:text-white hover:bg-red-500/20 transition-all w-full',
            collapsed && 'md:justify-center',
          )}
        >
          <Icon n="logout" size={18} className="shrink-0" />
          <span className={cn('text-sm font-medium', collapsed && 'md:hidden')}>Keluar</span>
        </button>
      </div>
    </aside>
  )
}
