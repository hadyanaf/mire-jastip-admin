'use client'

import { useState } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Icon, Input, SelectInput } from '@/components/ui'

export function ExportPage({ activePage, onNavigate }: {
  activePage: string
  onNavigate: (href: string) => void
}) {
  const orders = useAppStore(s => s.orders)
  const batches = useAppStore(s => s.batches)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [batchFilter, setBatchFilter] = useState('ALL')
  const [payFilter, setPayFilter] = useState('ALL')
  const [exported, setExported] = useState(false)

  const filtered = orders.filter(o => {
    const matchBatch = batchFilter === 'ALL' || o.batchId === batchFilter
    const matchPay = payFilter === 'ALL' || o.paymentStatus === payFilter
    const matchFrom = !dateFrom || o.createdAt >= dateFrom
    const matchTo = !dateTo || o.createdAt <= dateTo
    return matchBatch && matchPay && matchFrom && matchTo
  })

  const handleExport = () => {
    const headers = ['Order ID', 'Pelanggan', 'Label', 'Item', 'Total Mata Uang Asing', 'Total IDR', 'Ongkir', 'Grand Total IDR', 'Status Beli', 'Status Bayar', 'Tipe', 'Tanggal']
    const rows = filtered.map(o => [
      o.orderId, o.customerName, o.label || '',
      o.items.map(i => `${i.itemName} x${i.quantity}`).join('; '),
      o.totalPriceForeign, o.totalPriceIDR, o.shippingFee, o.grandTotalIDR,
      o.sellerStatus, o.paymentStatus, o.isDraft ? 'DRAFT' : 'ORDER', o.createdAt,
    ])
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `mire-jastip-export-${new Date().toISOString().slice(0, 10)}.csv`
    a.click(); URL.revokeObjectURL(url)
    setExported(true)
    setTimeout(() => setExported(false), 3000)
  }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title="Export CSV" subtitle="Ekspor data pesanan ke spreadsheet">
      <div className="max-w-xl flex flex-col gap-5">
        <Card>
          <div className="font-semibold text-gray-800 mb-4">Filter Export</div>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Dari Tanggal" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
              <Input label="Sampai Tanggal" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
            <SelectInput label="Batch" value={batchFilter} onChange={e => setBatchFilter(e.target.value)}
              options={[{ value: 'ALL', label: 'Semua Batch' }, ...batches.map(b => ({ value: b.batchId, label: b.name }))]} />
            <SelectInput label="Status Pembayaran" value={payFilter} onChange={e => setPayFilter(e.target.value)}
              options={[{ value: 'ALL', label: 'Semua Status' }, { value: 'PAID', label: 'Lunas' }, { value: 'DP', label: 'DP' }, { value: 'PENDING', label: 'Belum Bayar' }]} />
          </div>
        </Card>

        <Card className="bg-indigo-50 border-indigo-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-indigo-900 text-lg">{filtered.length} pesanan</div>
              <div className="text-sm text-indigo-500 mt-0.5">siap diekspor dengan filter yang dipilih</div>
            </div>
            <Btn onClick={handleExport} disabled={filtered.length === 0}
              variant={exported ? 'success' : 'primary'} size="lg"
              icon={<Icon n={exported ? 'check' : 'download'} size={18} />}>
              {exported ? 'Berhasil!' : 'Export CSV'}
            </Btn>
          </div>
        </Card>

        <Card>
          <div className="font-semibold text-gray-700 text-sm mb-3">Kolom yang diekspor</div>
          <div className="flex flex-wrap gap-2">
            {['Order ID', 'Nama Pelanggan', 'Label', 'Ringkasan Item', 'Total Mata Uang Asing', 'Total IDR', 'Ongkir', 'Grand Total', 'Status Beli', 'Status Bayar', 'Tanggal'].map(col => (
              <span key={col} className="px-2.5 py-1 bg-gray-100 rounded-lg text-xs text-gray-600 font-medium">{col}</span>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
