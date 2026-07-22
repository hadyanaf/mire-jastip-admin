'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, StatCard, Avatar, Divider } from '@/components/ui'
import { fmtIDR } from '@/lib/utils'
import { cn } from '@/lib/utils'

// ─── Simple SVG bar chart ────────────────────────────────────────────────────
function BarChart({ data, valueKey, labelKey, color = '#4845D2', height = 160 }: {
  data: Record<string, unknown>[]
  valueKey: string
  labelKey: string
  color?: string
  height?: number
}) {
  if (!data.length) return null
  const max = Math.max(...data.map(d => d[valueKey] as number), 1)
  return (
    <div className="flex items-end gap-2 w-full" style={{ height }}>
      {data.map((d, i) => {
        const pct = (d[valueKey] as number) / max
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
            <div className="text-gray-500 font-medium truncate w-full text-center" style={{ fontSize: 10 }}>
              {fmtIDR(d[valueKey] as number).replace('Rp\u00a0', 'Rp')}
            </div>
            <div className="w-full rounded-t-lg transition-all duration-500" style={{ height: Math.max(pct * (height - 40), 4), background: color, opacity: 0.85 + i * 0.02 }} />
            <div className="text-gray-500 truncate w-full text-center font-medium" style={{ fontSize: 10 }}>{d[labelKey] as string}</div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Stacked progress bar ─────────────────────────────────────────────────────
function StackedBar({ collected, outstanding, total }: { collected: number; outstanding: number; total: number }) {
  const collPct = total > 0 ? (collected / total) * 100 : 0
  const outPct = total > 0 ? (outstanding / total) * 100 : 0
  return (
    <div>
      <div className="flex rounded-xl overflow-hidden h-6 mb-3 bg-gray-100">
        {collPct > 0 && <div style={{ width: `${collPct}%` }} className="bg-emerald-500 transition-all duration-700" />}
        {outPct > 0 && <div style={{ width: `${outPct}%` }} className="bg-amber-400 transition-all duration-700" />}
      </div>
      <div className="flex gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />Terkumpul ({collPct.toFixed(0)}%)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />Sisa ({outPct.toFixed(0)}%)</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-gray-200 inline-block" />Belum ({(100 - collPct - outPct).toFixed(0)}%)</span>
      </div>
    </div>
  )
}

// ─── Donut chart ──────────────────────────────────────────────────────────────
function DonutChart({ segments, size = 140 }: { segments: { label: string; value: number; color: string }[]; size?: number }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0)
  if (total === 0) return <div className="text-xs text-gray-400 text-center py-8">Tidak ada data</div>
  const r = 50; const cx = 60; const cy = 60
  const circ = 2 * Math.PI * r
  let cumPct = 0
  const slices = segments.map(seg => {
    const pct = seg.value / total
    const dash = pct * circ
    const gap = circ - dash
    const offset = circ - cumPct * circ
    cumPct += pct
    return { ...seg, dash, gap, offset }
  })
  return (
    <div className="flex flex-col items-center gap-4">
      <svg width={size} height={size} viewBox="0 0 120 120">
        {slices.map((s, i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth="18"
            strokeDasharray={`${s.dash} ${s.gap}`} strokeDashoffset={s.offset}
            transform={`rotate(-90 ${cx} ${cy})`} />
        ))}
        <circle cx={cx} cy={cy} r="33" fill="white" />
        <text x={cx} y={cy - 5} textAnchor="middle" fill="#111827" fontSize="14" fontWeight="700">{total}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#9CA3AF" fontSize="8">pesanan</text>
      </svg>
      <div className="flex flex-col gap-1.5 w-full">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />{s.label}</span>
            <span className="font-semibold text-gray-700">{s.value} ({total > 0 ? ((s.value / total) * 100).toFixed(0) : 0}%)</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProfitPage({ activePage, onNavigate }: {
  activePage: string
  onNavigate: (href: string) => void
}) {
  const orders = useAppStore(s => s.orders)
  const batches = useAppStore(s => s.batches)
  const [batchFilter, setBatchFilter] = useState('ALL')

  // Draft tidak pernah ikut analisa profit.
  const filtered = useMemo(() => {
    const real = orders.filter(o => !o.isDraft)
    return batchFilter === 'ALL' ? real : real.filter(o => o.batchId === batchFilter)
  }, [orders, batchFilter])

  const potentialProfit = filtered.reduce((s, o) => s + o.shippingFee, 0)
  const totalRevenue = filtered.reduce((s, o) => s + o.grandTotalIDR, 0)
  const collected =
    filtered.filter(o => o.paymentStatus === 'PAID').reduce((s, o) => s + o.grandTotalIDR, 0) +
    filtered.filter(o => o.paymentStatus === 'DP').reduce((s, o) => s + (o.dpAmount ?? 0), 0)
  const outstanding =
    filtered.filter(o => o.paymentStatus === 'PENDING').reduce((s, o) => s + o.grandTotalIDR, 0) +
    filtered.filter(o => o.paymentStatus === 'DP').reduce((s, o) => s + (o.remainingAmount ?? 0), 0)

  const payBreakdown = [
    { label: 'Belum Bayar', value: filtered.filter(o => o.paymentStatus === 'PENDING').length, color: '#F87171' },
    { label: 'Down Payment', value: filtered.filter(o => o.paymentStatus === 'DP').length, color: '#38BDF8' },
    { label: 'Lunas', value: filtered.filter(o => o.paymentStatus === 'PAID').length, color: '#34D399' },
  ]

  const labelMap: Record<string, number> = {}
  filtered.forEach(o => { labelMap[o.label] = (labelMap[o.label] || 0) + o.shippingFee })
  const labelData = Object.entries(labelMap).map(([label, profit]) => ({ label, profit })).sort((a, b) => b.profit - a.profit)

  const custMap: Record<string, { name: string; total: number; count: number }> = {}
  filtered.forEach(o => {
    custMap[o.customerId] = {
      name: o.customerName,
      total: (custMap[o.customerId]?.total || 0) + o.grandTotalIDR,
      count: (custMap[o.customerId]?.count || 0) + 1,
    }
  })
  const topCustomers = Object.values(custMap).sort((a, b) => b.total - a.total).slice(0, 5)

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title="Profit" subtitle="Analisa keuangan trip jastip Anda">
      {/* Batch filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button onClick={() => setBatchFilter('ALL')}
          className={cn('px-4 py-2 rounded-xl text-sm font-medium border transition-all', batchFilter === 'ALL' ? 'bg-[#4845D2] text-white border-[#4845D2] shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300')}>
          Semua Trip
        </button>
        {batches.map(b => (
          <button key={b.batchId} onClick={() => setBatchFilter(b.batchId)}
            className={cn('px-4 py-2 rounded-xl text-sm font-medium border transition-all', batchFilter === b.batchId ? 'bg-[#4845D2] text-white border-[#4845D2] shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300')}>
            {b.name}
          </button>
        ))}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Potensi Profit" value={fmtIDR(potentialProfit)} icon="💰" accent="bg-emerald-50 text-emerald-500" sub="total jasa / ongkir" />
        <StatCard label="Terkumpul" value={fmtIDR(collected)} icon="✅" accent="bg-sky-50 text-sky-500" sub="sudah dibayar" />
        <StatCard label="Sisa Tagihan" value={fmtIDR(outstanding)} icon="⏳" accent="bg-amber-50 text-amber-500" sub="belum lunas" />
        <StatCard label="Total Pesanan" value={filtered.length} icon="📦" accent="bg-indigo-50 text-indigo-500"
          sub={batchFilter === 'ALL' ? 'dari semua batch' : batches.find(b => b.batchId === batchFilter)?.name} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        <div className="lg:col-span-2">
          <Card>
            <div className="font-semibold text-gray-800 mb-1">Pendapatan vs Sisa Tagihan</div>
            <div className="text-xs text-gray-400 mb-5">Total pendapatan: {fmtIDR(totalRevenue)}</div>
            <StackedBar collected={collected} outstanding={outstanding} total={totalRevenue} />
            <Divider />
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Total Tagihan', value: fmtIDR(totalRevenue), color: 'text-gray-900' },
                { label: 'Sudah Terkumpul', value: fmtIDR(collected), color: 'text-emerald-600' },
                { label: 'Sisa Tagihan', value: fmtIDR(outstanding), color: 'text-amber-600' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <div className={`font-bold text-base ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <Card>
          <div className="font-semibold text-gray-800 mb-4">Status Pembayaran</div>
          <DonutChart segments={payBreakdown} />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card>
          <div className="font-semibold text-gray-800 mb-1">Profit per Kategori</div>
          <div className="text-xs text-gray-400 mb-5">Berdasarkan total jasa dari setiap label</div>
          {labelData.length === 0
            ? <div className="text-center py-10 text-gray-400 text-sm">Belum ada data</div>
            : <BarChart data={labelData} valueKey="profit" labelKey="label" />
          }
        </Card>

        <Card>
          <div className="font-semibold text-gray-800 mb-4">Top Pelanggan</div>
          {topCustomers.length === 0
            ? <div className="text-center py-10 text-gray-400 text-sm">Belum ada data</div>
            : (
              <div className="flex flex-col gap-3">
                {topCustomers.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? 'bg-amber-100 text-amber-600' : i === 1 ? 'bg-gray-100 text-gray-500' : i === 2 ? 'bg-orange-100 text-orange-600' : 'bg-gray-50 text-gray-400'}`}>
                      {i + 1}
                    </div>
                    <Avatar name={c.name} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">{c.name}</div>
                      <div className="text-xs text-gray-400">{c.count} pesanan</div>
                    </div>
                    <div className="text-sm font-bold text-gray-900">{fmtIDR(c.total)}</div>
                  </div>
                ))}
              </div>
            )}
        </Card>
      </div>
    </AppShell>
  )
}
