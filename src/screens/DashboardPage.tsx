'use client'

import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, StatCard, Btn, Avatar, PaymentBadge, DraftBadge, Icon, EmptyState } from '@/components/ui'
import { fmtIDR, fmtDate } from '@/lib/utils'

type NavigateTo = (p: { id: string; [k: string]: string }) => void

export function DashboardPage({ activePage, onNavigate, navigateTo }: {
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const batches = useAppStore(s => s.batches)
  const orders = useAppStore(s => s.orders)
  const customers = useAppStore(s => s.customers)
  const calcBatchProfit = useAppStore(s => s.calcBatchProfit)
  const setActiveBatchId = useAppStore(s => s.setActiveBatchId)

  const activeB = batches.filter(b => b.status === 'ACTIVE')
  const allProfit = batches.reduce((s, b) => s + calcBatchProfit(b.batchId).potentialProfit, 0)
  const allCollected = batches.reduce((s, b) => s + calcBatchProfit(b.batchId).collected, 0)
  const recentOrders = [...orders].sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))).slice(0, 5)

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title="Dashboard" subtitle="Ringkasan bisnis jastip Anda">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Pesanan" value={orders.filter(o => !o.isDraft).length} icon="📦" accent="bg-indigo-50 text-indigo-500" sub="semua batch" />
        <StatCard label="Total Pelanggan" value={customers.length} icon="👥" accent="bg-violet-50 text-violet-500" sub="terdaftar" />
        <StatCard label="Potensi Profit" value={fmtIDR(allProfit)} icon="💰" accent="bg-emerald-50 text-emerald-500" sub="semua trip" />
        <StatCard label="Total Terkumpul" value={fmtIDR(allCollected)} icon="✅" accent="bg-sky-50 text-sky-500" sub="sudah dibayar" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Active batches */}
        <div className="lg:col-span-1">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Batch Aktif</h2>
            <Btn variant="ghost" size="sm" onClick={() => onNavigate('/batches')} icon={<Icon n="chevright" size={14} />} className="text-[#4845D2]">Semua</Btn>
          </div>
          <div className="flex flex-col gap-3">
            {activeB.length === 0 && (
              <Card>
                <EmptyState icon="✈️" title="Belum ada batch aktif" action={<Btn size="sm" onClick={() => onNavigate('/batches')}>Buat Batch</Btn>} />
              </Card>
            )}
            {activeB.map(b => {
              const p = calcBatchProfit(b.batchId)
              return (
                <Card key={b.batchId} padding={false} onClick={() => { setActiveBatchId(b.batchId); navigateTo({ id: 'batchDetail', batchId: b.batchId }) }}>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="font-semibold text-gray-900 text-sm">{b.name}</div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">AKTIF</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><div className="text-xs text-gray-400">Pesanan</div><div className="text-sm font-bold text-gray-900">{p.orderCount}</div></div>
                      <div><div className="text-xs text-gray-400">Profit</div><div className="text-sm font-bold text-emerald-600">{fmtIDR(p.potentialProfit)}</div></div>
                    </div>
                    {b.departureDate && (
                      <div className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                        <Icon n="plane" size={12} />Berangkat {fmtDate(b.departureDate)}
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Recent orders */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Pesanan Terbaru</h2>
            <Btn variant="ghost" size="sm" onClick={() => onNavigate('/orders')} icon={<Icon n="chevright" size={14} />} className="text-[#4845D2]">Semua</Btn>
          </div>
          <Card padding={false}>
            {recentOrders.length === 0 && <div className="p-5"><EmptyState icon="📭" title="Belum ada pesanan" /></div>}
            <div className="divide-y divide-gray-50">
              {recentOrders.map(o => (
                <div key={o.orderId}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors cursor-pointer"
                  onClick={() => navigateTo({ id: 'orderDetail', orderId: o.orderId })}
                >
                  <Avatar name={o.customerName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate flex items-center gap-1.5">
                      <span className="truncate">{o.customerName}</span>{o.isDraft && <DraftBadge />}
                    </div>
                    <div className="text-xs text-gray-400 truncate">{o.label} · {o.items.map(it => it.itemName).join(', ')}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className={`text-sm font-semibold ${o.isDraft ? 'text-gray-400' : 'text-gray-900'}`}>{fmtIDR(o.grandTotalIDR)}</div>
                    <PaymentBadge status={o.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
