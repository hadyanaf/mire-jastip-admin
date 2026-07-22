'use client'

import { useState } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, StatCard, Btn, Avatar, SellerBadge, PaymentBadge, DraftBadge, Icon, EmptyState, Modal, Input, Textarea } from '@/components/ui'
import { fmtIDR, fmtDate } from '@/lib/utils'
import { getCountryByCode } from '@/domain/types'

type NavigateTo = (p: { id: string; [k: string]: string }) => void


export function BatchDetailPage({ batchId, activePage, onNavigate, navigateTo }: {
  batchId: string
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const batches = useAppStore(s => s.batches)
  const calcBatchProfit = useAppStore(s => s.calcBatchProfit)
  const closeBatch = useAppStore(s => s.closeBatch)
  const deleteBatch = useAppStore(s => s.deleteBatch)
  const updateBatch = useAppStore(s => s.updateBatch)
  const getOrdersForBatch = useAppStore(s => s.getOrdersForBatch)
  const setActiveBatchId = useAppStore(s => s.setActiveBatchId)

  const batch = batches.find(b => b.batchId === batchId)
  const [showEdit, setShowEdit] = useState(false)
  const [showClose, setShowClose] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [form, setForm] = useState<{ name: string; departureDate: string; returnDate: string; notes: string }>({ name: '', departureDate: '', returnDate: '', notes: '' })

  if (!batch) {
    return (
      <AppShell activePage={activePage} onNavigate={onNavigate} title="Batch">
        <Card><EmptyState title="Batch tidak ditemukan" /></Card>
      </AppShell>
    )
  }

  const p = calcBatchProfit(batchId)
  const country = getCountryByCode(batch.country || 'JP')
  const bOrders = getOrdersForBatch(batchId).sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
  const isActive = batch.status === 'ACTIVE'

  const handleEdit = () => {
    setForm({ name: batch.name, departureDate: batch.departureDate || '', returnDate: batch.returnDate || '', notes: batch.notes || '' })
    setShowEdit(true)
  }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate}
      title={batch.name}
      subtitle={`${fmtDate(batch.departureDate)} — ${fmtDate(batch.returnDate)}`}
      actions={
        <div className="flex gap-2 flex-nowrap">
          <Btn variant="secondary" size="sm" icon={<Icon n="chevleft" size={15} />} onClick={() => onNavigate('/batches')}>Semua Batch</Btn>
          {isActive && <>
            <Btn variant="secondary" size="sm" icon={<Icon n="edit" size={15} />} onClick={handleEdit}>Edit</Btn>
            <Btn variant="warning" size="sm" icon={<Icon n="lock" size={15} />} onClick={() => setShowClose(true)}>Tutup Batch</Btn>
          </>}
          <Btn variant="danger" size="sm" icon={<Icon n="trash" size={15} />} onClick={() => setShowDelete(true)}>Hapus</Btn>
        </div>
      }
    >
      {!isActive && (
        <div className="mb-4 flex items-center gap-2 text-sm bg-amber-50 text-amber-700 border border-amber-200 rounded-xl px-4 py-3">
          <Icon n="lock" size={16} />Batch ini sudah ditutup — mode baca saja.
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Pesanan" value={p.orderCount} icon="📦" accent="bg-indigo-50 text-indigo-500" />
        <StatCard label="Potensi Profit" value={fmtIDR(p.potentialProfit)} icon="💰" accent="bg-emerald-50 text-emerald-500" />
        <StatCard label="Terkumpul" value={fmtIDR(p.collected)} icon="✅" accent="bg-sky-50 text-sky-500" />
        <StatCard label="Sisa Tagihan" value={fmtIDR(p.outstanding)} icon="⏳" accent="bg-amber-50 text-amber-500" />
      </div>

      {/* Country info */}
      <Card className="mb-5 bg-indigo-50 border-indigo-100">
        <div className="flex items-center gap-3 text-sm text-indigo-700">
          <span className="text-2xl">{country.flag}</span>
          <div>
            <div className="font-semibold">{country.name} · {country.currency}</div>
            <div className="text-xs text-indigo-500">{country.symbol}1 = Rp {country.rateToIDR.toLocaleString('id-ID')}{batch.customRate ? ` (custom: Rp ${Number(batch.customRate).toLocaleString('id-ID')})` : ' (live)'}</div>
          </div>
        </div>
      </Card>

      {batch.notes && (
        <Card className="mb-5 bg-gray-50 border-gray-100">
          <div className="text-sm text-gray-600 flex gap-2"><Icon n="note" size={16} className="shrink-0 mt-0.5" />{batch.notes}</div>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3">
        <h2 className="font-semibold text-gray-800">Pesanan dalam Batch ini ({bOrders.length})</h2>
        {isActive && (
          <Btn size="sm" icon={<Icon n="plus" size={15} />} onClick={() => { setActiveBatchId(batchId); navigateTo({ id: 'orders' }) }}>
            Tambah Pesanan
          </Btn>
        )}
      </div>
      <Card padding={false}>
        {bOrders.length === 0 ? (
          <div className="p-5"><EmptyState icon="📭" title="Belum ada pesanan" desc="Tambah pesanan pertama untuk batch ini." /></div>
        ) : (
          <div className="divide-y divide-gray-50">
            {bOrders.map(o => (
              <div key={o.orderId}
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 cursor-pointer transition-colors"
                onClick={() => navigateTo({ id: 'orderDetail', orderId: o.orderId })}
              >
                <Avatar name={o.customerName} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-900 truncate flex items-center gap-1.5">
                    <span className="truncate">{o.customerName}</span>{o.isDraft && <DraftBadge />}
                  </div>
                  <div className="text-xs text-gray-400 truncate">{o.label} · {o.items[0]?.itemName}{o.items.length > 1 ? ` +${o.items.length - 1}` : ''}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className={`text-sm font-bold ${o.isDraft ? 'text-gray-400' : 'text-gray-900'}`}>{fmtIDR(o.grandTotalIDR)}</div>
                  <div className="flex gap-1"><SellerBadge status={o.sellerStatus} /><PaymentBadge status={o.paymentStatus} /></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Batch"
        footer={<><Btn variant="secondary" onClick={() => setShowEdit(false)}>Batal</Btn><Btn onClick={() => { updateBatch(batchId, form); setShowEdit(false) }}>Simpan</Btn></>}>
        <div className="flex flex-col gap-4">
          <Input label="Nama Batch" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-xs text-gray-500">Kurs live: <strong className="text-gray-800">{country.symbol}1 = Rp {country.rateToIDR.toLocaleString('id-ID')}</strong> <span className="text-gray-400">({country.currency} → IDR)</span></span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Tanggal Berangkat" type="date" value={form.departureDate} onChange={e => setForm(f => ({ ...f, departureDate: e.target.value }))} />
            <Input label="Tanggal Pulang" type="date" value={form.returnDate} onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))} />
          </div>
          <Textarea label="Catatan" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
      </Modal>

      <Modal open={showClose} onClose={() => setShowClose(false)} title="Tutup Batch" size="sm"
        footer={<><Btn variant="secondary" onClick={() => setShowClose(false)}>Batal</Btn><Btn variant="danger" onClick={() => { closeBatch(batchId); setShowClose(false) }}>Ya, Tutup</Btn></>}>
        <p className="text-sm text-gray-600">Batch "<strong>{batch.name}</strong>" akan ditutup dan menjadi <strong>read-only</strong>. Pesanan tidak bisa ditambahkan lagi. Lanjutkan?</p>
      </Modal>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Hapus Batch" size="sm"
        footer={<><Btn variant="secondary" onClick={() => setShowDelete(false)}>Batal</Btn><Btn variant="danger" onClick={() => { deleteBatch(batchId); onNavigate('/batches') }}>Ya, Hapus</Btn></>}>
        <p className="text-sm text-gray-600">Batch "<strong>{batch.name}</strong>" beserta semua data terkait akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      </Modal>
    </AppShell>
  )
}
