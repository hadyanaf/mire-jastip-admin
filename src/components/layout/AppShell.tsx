'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { useAppStore } from '@/stores/app-store'
import { Icon } from '@/components/ui'
import { cn } from '@/lib/utils'

export function AppShell({
  activePage,
  onNavigate,
  title,
  subtitle,
  actions,
  children,
}: {
  activePage: string
  onNavigate: (href: string) => void
  title: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const activeBatch = useAppStore(s => s.batches.find(b => b.batchId === s.activeBatchId))

  return (
    <div className="min-h-screen bg-[#F6F7FB]">
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        collapsed={collapsed}
        onCollapseToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Top bar */}
      <header
        className={cn(
          'fixed top-0 right-0 z-10 bg-white/95 backdrop-blur border-b border-gray-100 transition-all duration-300',
          'left-0',
          collapsed ? 'md:left-16' : 'md:left-60'
        )}
      >
        {/* Title row */}
        <div className="flex items-center justify-between px-4 md:px-6 h-14 md:h-16 gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile hamburger */}
            <button
              className="md:hidden p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icon n="menu" size={20} />
            </button>
            <div className="min-w-0">
              <div className="font-bold text-gray-900 text-lg leading-tight truncate">{title}</div>
              {subtitle && <div className="text-xs text-gray-400 truncate">{subtitle}</div>}
            </div>
            {activeBatch?.status === 'CLOSED' && (
              <span className="hidden sm:flex items-center gap-1 text-xs bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-1 rounded-full font-medium shrink-0">
                <Icon n="lock" size={12} /> Read-only
              </span>
            )}
          </div>
          {/* Desktop actions */}
          {actions && <div className="hidden md:flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
        {/* Mobile actions — scrollable row below title */}
        {actions && (
          <div className="flex md:hidden items-center gap-2 px-4 pb-3 pr-6 overflow-x-auto flex-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {actions}
          </div>
        )}
      </header>

      <main
        className={cn(
          'transition-all duration-300 min-h-screen',
          actions ? 'pt-[6.5rem] md:pt-16' : 'pt-14 md:pt-16',
          'ml-0',
          collapsed ? 'md:ml-16' : 'md:ml-60'
        )}
      >
        <div className="p-4 md:p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
