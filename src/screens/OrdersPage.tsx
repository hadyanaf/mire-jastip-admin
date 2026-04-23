'use client'

import { useState, useMemo, useEffect } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Badge, Avatar, SellerBadge, PaymentBadge, Icon, EmptyState, SearchInput, Modal, Input, SelectInput, Textarea } from '@/components/ui'
import { fmtIDR, fmtForeign, fmtDate } from '@/lib/utils'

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

function LabelDropdown({ value, onChange, labels, onAddLabel }: {
  value: string; onChange: (v: string) => void
  labels: string[]; onAddLabel: (label: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">Kategori / Label</label>
      <div className="relative">
        <button type="button" onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] bg-white text-left">
          <span className={value ? 'text-gray-900' : 'text-gray-400'}>{value || 'Pilih kategori...'}</span>
          <Icon n="chevdown" size={14} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setAdding(false) }} />
            <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-56 flex flex-col">
              <div className="overflow-y-auto flex-1">
                {labels.map(lbl => (
                  <button key={lbl} type="button" onClick={() => { onChange(lbl); setOpen(false) }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${value === lbl ? 'text-[#4845D2] font-semibold bg-indigo-50/50' : 'text-gray-700'}`}>
                    {lbl}{value === lbl && <Icon n="check" size={14} className="text-[#4845D2]" />}
                  </button>
                ))}
              </div>
              <div className="border-t border-gray-100 p-2">
                {!adding ? (
                  <button type="button" onClick={() => setAdding(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#4845D2] font-medium hover:bg-indigo-50 transition-colors">
                    <Icon n="plus" size={14} />Tambah kategori baru
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input autoFocus value={newLabel} onChange={e => setNewLabel(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newLabel.trim()) { onAddLabel(newLabel.trim()); onChange(newLabel.trim()); setNewLabel(''); setAdding(false); setOpen(false) }
                        if (e.key === 'Escape') setAdding(false)
                      }}
                      placeholder="Nama kategori..."
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2]" />
                    <button type="button"
                      onClick={() => { if (newLabel.trim()) { onAddLabel(newLabel.trim()); onChange(newLabel.trim()); setNewLabel(''); setAdding(false); setOpen(false) } }}
                      className="shrink-0 px-3 py-1.5 bg-[#4845D2] text-white rounded-lg text-sm font-medium hover:bg-[#3c39b8]">Tambah</button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function LocationDropdown({ value, onChange, locations, onAddLocation }: {
  value: string; onChange: (v: string) => void
  locations: string[]; onAddLocation: (loc: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newLoc, setNewLoc] = useState('')
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">Lokasi Beli</label>
      <div className="relative">
        <button type="button" onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] bg-white text-left">
          <span className={value ? 'text-gray-900' : 'text-gray-400'}>{value || 'Pilih lokasi...'}</span>
          <Icon n="chevdown" size={14} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setAdding(false) }} />
            <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-56 flex flex-col">
              <div className="overflow-y-auto flex-1">
                {locations.map(loc => (
                  <button key={loc} type="button" onClick={() => { onChange(loc); setOpen(false) }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${value === loc ? 'text-[#4845D2] font-semibold bg-indigo-50/50' : 'text-gray-700'}`}>
                    {loc}{value === loc && <Icon n="check" size={14} className="text-[#4845D2]" />}
                  </button>
                ))}
              </div>
              <div className="border-t border-gray-100 p-2">
                {!adding ? (
                  <button type="button" onClick={() => setAdding(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#4845D2] font-medium hover:bg-indigo-50 transition-colors">
                    <Icon n="plus" size={14} />Tambah lokasi baru
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input autoFocus value={newLoc} onChange={e => setNewLoc(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && newLoc.trim()) { onAddLocation(newLoc.trim()); onChange(newLoc.trim()); setNewLoc(''); setAdding(false); setOpen(false) }
                        if (e.key === 'Escape') setAdding(false)
                      }}
                      placeholder="Nama toko / lokasi..."
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2]" />
                    <button type="button"
                      onClick={() => { if (newLoc.trim()) { onAddLocation(newLoc.trim()); onChange(newLoc.trim()); setNewLoc(''); setAdding(false); setOpen(false) } }}
                      className="shrink-0 px-3 py-1.5 bg-[#4845D2] text-white rounded-lg text-sm font-medium hover:bg-[#3c39b8]">Tambah</button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const customers = useAppStore(s => s.customers)
  const addOrder = useAppStore(s => s.addOrder)
  const addCustomer = useAppStore(s => s.addCustomer)
  const locations = useAppStore(s => s.locations)
  const labels = useAppStore(s => s.labels)
  const storeAddLocation = useAppStore(s => s.addLocation)
  const storeAddLabel = useAppStore(s => s.addLabel)
  const activeBatchId = useAppStore(s => s.activeBatchId)
  const getRateForBatch = useAppStore(s => s.getRateForBatch)
  const getBatchCountry = useAppStore(s => s.getBatchCountry)
  const country = getBatchCountry(activeBatchId ?? '')
  const defaultRate = getRateForBatch(activeBatchId ?? '')
  const sym = country.symbol

  const [customRate, setCustomRate] = useState(defaultRate)
  const [custMode, setCustMode] = useState<'existing' | 'new'>('existing')
  const [custId, setCustId] = useState(customers[0]?.customerId || '')
  const [newCust, setNewCust] = useState({ name: '', phone: '' })
  const [label, setLabel] = useState(labels[0] || '')
  const [buyLocation, setBuyLocation] = useState('')
  const [items, setItems] = useState([{ itemName: '', quantity: 1, pricePerItem: '' as string | number }])
  const [shippingFee, setShippingFee] = useState('50000')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (labels.length > 0 && !label) setLabel(labels[0])
  }, [labels, label])

  const totalForeign = items.reduce((s, i) => s + Number(i.pricePerItem) * Number(i.quantity), 0)
  const totalIDR = Math.round(totalForeign * customRate)
  const grandTotal = totalIDR + Number(shippingFee)

  const addItem = () => setItems(prev => [...prev, { itemName: '', quantity: 1, pricePerItem: '' as string | number }])
  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx))
  const setItem = (idx: number, field: string, val: string | number) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it))

  const handleSave = () => {
    let finalCustId = custId
    let custName = ''
    if (custMode === 'new') {
      const nc = addCustomer({ name: newCust.name, phone: newCust.phone, instagram: '', city: '', notes: '' })
      finalCustId = nc.customerId
      custName = newCust.name
    } else {
      custName = customers.find(c => c.customerId === custId)?.name || ''
    }
    const coercedItems = items.map(i => ({ ...i, pricePerItem: Number(i.pricePerItem) }))
    addOrder({ batchId: activeBatchId!, customerId: finalCustId, customerName: custName, label, buyLocation, items: coercedItems, totalPriceForeign: totalForeign, totalPriceIDR: totalIDR, shippingFee: Number(shippingFee), grandTotalIDR: grandTotal, sellerStatus: 'PENDING', paymentStatus: 'PENDING', dpAmount: null, remainingAmount: null, notes })
    onClose()
  }

  const valid = (custMode === 'existing' ? !!custId : (!!newCust.name && !!newCust.phone)) && items.every(i => i.itemName && Number(i.pricePerItem) > 0)

  return (
    <Modal open onClose={onClose} title="Tambah Pesanan Baru" size="lg"
      footer={<><Btn variant="secondary" onClick={onClose}>Batal</Btn><Btn onClick={handleSave} disabled={!valid}>Simpan Pesanan</Btn></>}>
      <div className="flex flex-col gap-4">
        {/* Customer */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Pelanggan</div>
          <div className="flex gap-2 mb-3">
            {(['existing', 'new'] as const).map(m => (
              <button key={m} onClick={() => setCustMode(m)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${custMode === m ? 'bg-[#4845D2] text-white border-[#4845D2]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                {m === 'existing' ? 'Pelanggan Lama' : '+ Pelanggan Baru'}
              </button>
            ))}
          </div>
          {custMode === 'existing' ? (
            <SelectInput value={custId} onChange={e => setCustId(e.target.value)}
              options={customers.map(c => ({ value: c.customerId, label: `${c.name} — ${c.phone}` }))} />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Nama lengkap" value={newCust.name} onChange={e => setNewCust(p => ({ ...p, name: e.target.value }))} required />
              <Input placeholder="Nomor WhatsApp" value={newCust.phone} onChange={e => setNewCust(p => ({ ...p, phone: e.target.value }))} required />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <LabelDropdown value={label} onChange={setLabel} labels={labels} onAddLabel={storeAddLabel} />
          <LocationDropdown value={buyLocation} onChange={setBuyLocation} locations={locations} onAddLocation={storeAddLocation} />
        </div>

        {/* Exchange rate */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Kurs {country.currency} → IDR</label>
          <div className="flex items-center gap-2">
            <div className="flex items-center flex-1 border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#4845D2]/25 focus-within:border-[#4845D2] bg-white">
              <span className="px-3 py-2 text-sm text-gray-400 bg-gray-50 border-r border-gray-200 shrink-0">{sym}1 =</span>
              <input type="number" value={customRate} onChange={e => setCustomRate(Number(e.target.value))} className="flex-1 px-3 py-2 text-sm focus:outline-none" />
              <span className="px-3 py-2 text-sm text-gray-400 bg-gray-50 border-l border-gray-200 shrink-0">IDR</span>
            </div>
            {customRate !== defaultRate && (
              <button type="button" onClick={() => setCustomRate(defaultRate)} className="text-xs text-[#4845D2] font-medium hover:underline shrink-0 flex items-center gap-1">
                <Icon n="refresh" size={12} />Reset
              </button>
            )}
          </div>
          {customRate !== defaultRate
            ? <div className="text-xs text-amber-600 flex items-center gap-1.5"><Icon n="info" size={12} />Kurs diubah dari default {sym}1 = Rp {defaultRate.toLocaleString('id-ID')}</div>
            : <div className="text-xs text-gray-400 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />Menggunakan kurs live batch</div>
          }
        </div>

        {/* Items */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium text-gray-700">Item Pesanan</div>
            <Btn variant="ghost" size="xs" icon={<Icon n="plus" size={13} />} onClick={addItem}>Tambah Item</Btn>
          </div>
          <div className="flex flex-col gap-2">
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input className="col-span-5 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2]"
                  placeholder="Nama item" value={item.itemName} onChange={e => setItem(idx, 'itemName', e.target.value)} />
                <input type="number" min="1" className="col-span-2 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] text-center"
                  placeholder="Qty" value={item.quantity} onChange={e => setItem(idx, 'quantity', e.target.value)} />
                <input
                  type="text" inputMode="numeric"
                  className="col-span-4 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2]"
                  placeholder={`Harga (${sym})`}
                  value={item.pricePerItem !== '' && item.pricePerItem !== undefined ? new Intl.NumberFormat('id-ID').format(Number(item.pricePerItem)) : ''}
                  onChange={e => {
                    let raw = e.target.value.replace(/\D/g, '')
                    if (raw.length > 6) raw = raw.slice(0, 6)
                    setItem(idx, 'pricePerItem', raw)
                  }}
                />
                {items.length > 1 && (
                  <button onClick={() => removeItem(idx)} className="col-span-1 text-gray-300 hover:text-red-400 transition-colors flex items-center justify-center">
                    <Icon n="trash" size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <Input label="Ongkir / Biaya Jasa (IDR)" type="number" value={shippingFee} onChange={e => setShippingFee(e.target.value)} />
        <Textarea label="Catatan" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Warna, ukuran, atau catatan khusus..." rows={2} />

        <div className="bg-gray-50 rounded-xl p-4 text-sm">
          <div className="flex justify-between text-gray-500 mb-1"><span>Total Harga ({country.currency})</span><span className="font-medium text-gray-900">{fmtForeign(totalForeign, sym)}</span></div>
          <div className="flex justify-between text-gray-500 mb-1"><span>Total Harga (IDR) @{customRate}</span><span className="font-medium text-gray-900">{fmtIDR(totalIDR)}</span></div>
          <div className="flex justify-between text-gray-500 mb-2"><span>Ongkir / Jasa</span><span className="font-medium text-gray-900">{fmtIDR(Number(shippingFee))}</span></div>
          <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900"><span>Total Tagihan</span><span className="text-[#4845D2]">{fmtIDR(grandTotal)}</span></div>
        </div>
      </div>
    </Modal>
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
  const [sortBy, setSortBy] = useState('date_desc')
  const [showCreate, setShowCreate] = useState(false)

  const allOrders = getOrdersForBatch(activeBatchId ?? '')
  const filtered = useMemo(() => {
    const f = allOrders.filter(o => {
      const matchSearch = !search || o.customerName.toLowerCase().includes(search.toLowerCase()) || o.label?.toLowerCase().includes(search.toLowerCase()) || o.orderId.includes(search)
      const matchPay = payFilter === 'ALL' || o.paymentStatus === payFilter
      const matchSeller = sellerFilter === 'ALL' || o.sellerStatus === sellerFilter
      return matchSearch && matchPay && matchSeller
    })
    return f.sort((a, b) => {
      if (sortBy === 'date_asc') return String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? ''))
      if (sortBy === 'loc_asc') return (a.buyLocation ?? '').localeCompare(b.buyLocation ?? '')
      if (sortBy === 'loc_desc') return (b.buyLocation ?? '').localeCompare(a.buyLocation ?? '')
      return String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))
    })
  }, [allOrders, search, payFilter, sellerFilter, sortBy])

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
          <FilterDropdown label="Urut" value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} active={sortBy !== 'date_desc'} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon="📦" title="Tidak ada pesanan"
            desc={search || payFilter !== 'ALL' || sellerFilter !== 'ALL' ? 'Coba ubah filter pencarian.' : 'Belum ada pesanan untuk batch ini.'}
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
                    <span className="font-semibold text-gray-900 text-sm leading-tight">{o.customerName}</span>
                    <span className="text-sm font-bold text-gray-900 shrink-0">{fmtIDR(o.grandTotalIDR)}</span>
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

      {showCreate && <CreateOrderModal onClose={() => setShowCreate(false)} />}
    </AppShell>
  )
}
