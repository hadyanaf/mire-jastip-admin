'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAppStore } from '@/stores/app-store'
import { useFirestoreSync } from '@/hooks/useFirestoreSync'
import { useAuthSync } from '@/hooks/useAuthSync'
import { LoginPage } from '@/screens/LoginPage'
import { DashboardPage } from '@/screens/DashboardPage'
import { BatchesPage } from '@/screens/BatchesPage'
import { BatchDetailPage } from '@/screens/BatchDetailPage'
import { OrdersPage } from '@/screens/OrdersPage'
import { OrderDetailPage } from '@/screens/OrderDetailPage'
import { CustomersPage, CustomerDetailPage } from '@/screens/CustomersPage'
import { ProfitPage } from '@/screens/ProfitPage'
import { ExportPage } from '@/screens/ExportPage'
import { SettingsPage } from '@/screens/SettingsPage'

export type NavPage = { id: string; [k: string]: string }
export type NavigateTo = (p: NavPage) => void

const HREF_TO_ID: Record<string, string> = {
  '/dashboard': 'dashboard',
  '/batches': 'batches',
  '/orders': 'orders',
  '/customers': 'customers',
  '/profit': 'profit',
  '/export': 'export',
  '/settings': 'settings',
}

const ID_TO_HREF: Record<string, string> = {
  dashboard: '/dashboard', batches: '/batches', batchDetail: '/batches',
  orders: '/orders', orderDetail: '/orders', customers: '/customers',
  customerDetail: '/customers', profit: '/profit', export: '/export', settings: '/settings',
}

function pathToPage(path: string): NavPage {
  const id = HREF_TO_ID[path] ?? 'dashboard'
  return { id }
}

function pageToNav(p: NavPage): string {
  const map: Record<string, string> = {
    dashboard: 'dashboard', batches: 'batches', batchDetail: 'batches',
    orders: 'orders', orderDetail: 'orders', customers: 'customers',
    customerDetail: 'customers', profit: 'profit', export: 'export', settings: 'settings',
  }
  return map[p.id] ?? 'dashboard'
}

export function AppClient() {
  const authed = useAppStore(s => s.authed)
  const loading = useAppStore(s => s.loading)
  const [page, setPage] = useState<NavPage>(() =>
    typeof window !== 'undefined' ? pathToPage(window.location.pathname) : { id: 'dashboard' }
  )

  // Sync Firebase Auth state → Zustand authed
  useAuthSync()
  // Start Firestore real-time listeners (gated behind authed inside the hook)
  useFirestoreSync()

  // Sync URL → page on browser back/forward
  useEffect(() => {
    const handler = () => setPage(pathToPage(window.location.pathname))
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])

  const navigate = useCallback((href: string) => {
    const id = HREF_TO_ID[href]
    if (id) {
      window.history.pushState({}, '', href)
      setPage({ id })
    }
  }, [])

  const navigateTo = useCallback((p: NavPage) => {
    const href = ID_TO_HREF[p.id]
    if (href) window.history.pushState({}, '', href)
    setPage(p)
  }, [])

  const authChecked = useAppStore(s => s.authChecked)
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl bg-[#4845D2] flex items-center justify-center animate-pulse">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.5 6.5l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </div>
      </div>
    )
  }
  if (!authed) return <LoginPage />

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#4845D2] flex items-center justify-center animate-pulse">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.91a16 16 0 0 0 6.5 6.5l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </div>
          <p className="text-sm text-gray-400 font-medium">Memuat data...</p>
        </div>
      </div>
    )
  }

  const activePage = pageToNav(page)

  const screen = (() => {
    switch (page.id) {
      case 'dashboard':      return <DashboardPage activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'batches':        return <BatchesPage activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'batchDetail':    return <BatchDetailPage batchId={page.batchId} activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'orders':         return <OrdersPage activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'orderDetail':    return <OrderDetailPage orderId={page.orderId} activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'customers':      return <CustomersPage activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'customerDetail': return <CustomerDetailPage customerId={page.customerId} activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
      case 'profit':         return <ProfitPage activePage={activePage} onNavigate={navigate} />
      case 'export':         return <ExportPage activePage={activePage} onNavigate={navigate} />
      case 'settings':       return <SettingsPage activePage={activePage} onNavigate={navigate} />
      default:               return <DashboardPage activePage={activePage} onNavigate={navigate} navigateTo={navigateTo} />
    }
  })()

  return screen
}
