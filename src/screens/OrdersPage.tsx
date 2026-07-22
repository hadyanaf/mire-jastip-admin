'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Badge, Avatar, SellerBadge, PaymentBadge, DraftBadge, Icon, EmptyState, SearchInput } from '@/components/ui'
import { OrderFormModal } from '@/components/OrderFormModal'
import { fmtIDR, fmtDate } from '@/lib/utils'

type NavigateTo = (p: { id: string; [k: string]: string }) => void

const PAYMENT_FILTERS = [
  { value: 'ALL', label: 'Semua' },
  { value: 'PENDING', label: 'Belum Bayar' },
  { value: 'DP', label: 'DP' },
  { value: 'PAID', label: 'Lunas' },
]
const SELLER_FILTERS = [
  { value: 'ALL', label: 'Semua' },
  { value: 'PENDING', label: 'Belum Beli' },
  { value: 'PURCHASED', label: 'Sudah Dibeli' },
]
const DRAFT_FILTERS = [
  { value: 'ALL', label: 'Semua' },
  { value: 'ORDER', label: 'Pesanan' },
  { value: 'DRAFT', label: 'Draft' },
]
const SORT_OPTIONS = [
  { value: 'date_desc', label: 'Terbaru' },
  { value: 'date_asc', label: 'Terlama' },
  { value: 'loc_asc', label: 'Lokasi A→Z' },
  { value: 'loc_desc', label: 'Lokasi Z→A' },
]

function FilterDropdown({ label, value, onChange, options, active }: {
  label: string; value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]; active: boolean
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find(o => o.value === value)
  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${active ? 'bg-[#4845D2] text-white border-[#4845D2]' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
        <span className={`text-xs ${active ? 'text-white/70' : 'text-gray-400'}`}>{label}:</span>
        <span>{selected?.label}</span>
        <Icon n="chevdown" size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden min-w-[160px]">
            {options.map(o => (
              <button key={o.value} onClick={() => { onChange(o.value); setOpen(false) }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors hover:bg-gray-50 ${value === o.value ? 'text-[#4845D2] font-semibold bg-indigo-50/50' : 'text-gray-700'}`}>
                {o.label}
                {value === o.value && <Icon n="check" size={14} className="text-[#4845D2]" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function OrdersPage({ activePage, onNavigate, navigateTo }: {
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const getOrdersForBatch = useAppStore(s => s.getOrdersForBatch)
  const activeBatchId = useAppStore(s => s.activeBatchId)
  const activeBatch = useAppStore(s => s.batches.find(b => b.batchId === s.activeBatchId))

  const [search, setSearch] = useState('')
  const [payFilter, setPayFilter] = useState('ALL')
  const [sellerFilter, setSellerFilter] = useState('ALL')
  const [draftFilter, setDraftFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('date_desc')
  const [showCreate, setShowCreate] = useState(false)

  const allOrders = getOrdersForBatch(activeBatchId ?? '')
  const filtered = useMemo(() => {
    const f = allOrders.filter(o => {
      const matchSearch = !search || o.customerName.toLowerCase().includes(search.toLowerCase()) || o.label?.toLowerCase().includes(search.toLowerCase()) || o.orderId.includes(search)
      const matchPay = payFilter === 'ALL' || o.paymentStatus === payFilter
      const matchSeller = sellerFilter === 'ALL' || o.sellerStatus === sellerFilter
      const matchDraft = draftFilter === 'ALL' || (draftFilter === 'DRAFT' ? !!o.isDraft : !o.isDraft)
      return matchSearch && matchPay && matchSeller && matchDraft
    })
    return f.sort((a, b) => {
      if (sortBy === 'date_asc') return String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? ''))
      if (sortBy === 'loc_asc') return (a.buyLocation ?? '').localeCompare(b.buyLocation ?? '')
      if (sortBy === 'loc_desc') return (b.buyLocation ?? '').localeCompare(a.buyLocation ?? '')
      return String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))
    })
  }, [allOrders, search, payFilter, sellerFilter, draftFilter, sortBy])

  const isReadOnly = activeBatch?.status === 'CLOSED'

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate}
      title="Pesanan" subtitle={activeBatch?.name || 'Pilih batch'}
      actions={!isReadOnly && <Btn size="sm" icon={<Icon n="plus" size={15} />} onClick={() => setShowCreate(true)}>Tambah Pesanan</Btn>}>

      <div className="flex flex-col gap-3 mb-5">
        <SearchInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama, label, ID pesanan..." />
        <div className="flex flex-wrap gap-2">
          <FilterDropdown label="Pembayaran" value={payFilter} onChange={setPayFilter} options={PAYMENT_FILTERS} active={payFilter !== 'ALL'} />
          <FilterDropdown label="Pembelian" value={sellerFilter} onChange={setSellerFilter} options={SELLER_FILTERS} active={sellerFilter !== 'ALL'} />
          <FilterDropdown label="Tipe" value={draftFilter} onChange={setDraftFilter} options={DRAFT_FILTERS} active={draftFilter !== 'ALL'} />
          <FilterDropdown label="Urut" value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} active={sortBy !== 'date_desc'} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon="📦" title="Tidak ada pesanan"
            desc={search || payFilter !== 'ALL' || sellerFilter !== 'ALL' || draftFilter !== 'ALL' ? 'Coba ubah filter pencarian.' : 'Belum ada pesanan untuk batch ini.'}
            action={!isReadOnly && <Btn size="sm" onClick={() => setShowCreate(true)}>Tambah Pesanan</Btn>} />
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(o => (
            <Card key={o.orderId} padding={false} onClick={() => navigateTo({ id: 'orderDetail', orderId: o.orderId })}>
              <div className="flex items-start gap-3 px-4 py-3.5">
                <Avatar name={o.customerName} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm leading-tight flex items-center gap-1.5 flex-wrap">
                      {o.customerName}{o.isDraft && <DraftBadge />}
                    </span>
                    {/* Nominal draft dibuat pudar — tidak ikut hitungan mana pun. */}
                    <span className={`text-sm font-bold shrink-0 ${o.isDraft ? 'text-gray-400' : 'text-gray-900'}`}>{fmtIDR(o.grandTotalIDR)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-1">
                    <Badge variant="purple">{o.label}</Badge>
                    {o.buyLocation && <Badge variant="default"><Icon n="mappin" size={11} />{o.buyLocation}</Badge>}
                  </div>
                  <div className="text-xs text-gray-400 truncate mb-1">{o.items.map(i => `${i.itemName} ×${i.quantity}`).join(' · ')}</div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-gray-300">{fmtDate(o.createdAt)}</div>
                    <div className="flex gap-1 flex-wrap justify-end">
                      <SellerBadge status={o.sellerStatus} />
                      <PaymentBadge status={o.paymentStatus} />
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCreate && <OrderFormModal onClose={() => setShowCreate(false)} />}
    </AppShell>
  )
}
