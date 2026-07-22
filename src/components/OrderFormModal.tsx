'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/stores/app-store'
import { Btn, Icon, Modal, Input, SelectInput, Textarea } from '@/components/ui'
import { fmtIDR, fmtForeign, groupNum, digitsOnly, reformatNumberInput } from '@/lib/utils'
import type { Order } from '@/domain/types'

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

type ItemDraft = { itemName: string; quantity: string | number; pricePerItem: string | number }

const blankItem = (): ItemDraft => ({ itemName: '', quantity: 1, pricePerItem: '' })


/**
 * Form pesanan dua mode: tambah baru (tanpa `order`) atau edit (dengan `order`).
 * Pada mode edit semua field diisi dari pesanan yang ada, jadi user tinggal ubah
 * bagian yang perlu saja. Status pembelian/pembayaran tidak ikut diedit di sini —
 * itu tetap dikelola dari panel status di halaman detail.
 */
export function OrderFormModal({ order, onClose, onSaved }: {
  order?: Order
  onClose: () => void
  onSaved?: (asDraft: boolean) => void
}) {
  const isEdit = !!order
  const customers = useAppStore(s => s.customers)
  const addOrder = useAppStore(s => s.addOrder)
  const updateOrder = useAppStore(s => s.updateOrder)
  const addCustomer = useAppStore(s => s.addCustomer)
  const locations = useAppStore(s => s.locations)
  const labels = useAppStore(s => s.labels)
  const storeAddLocation = useAppStore(s => s.addLocation)
  const storeAddLabel = useAppStore(s => s.addLabel)
  const activeBatchId = useAppStore(s => s.activeBatchId)
  const getRateForBatch = useAppStore(s => s.getRateForBatch)
  const getBatchCountry = useAppStore(s => s.getBatchCountry)

  const batchId = order?.batchId ?? activeBatchId ?? ''
  const country = getBatchCountry(batchId)
  const defaultRate = getRateForBatch(batchId)
  const sym = country.symbol

  // Kurs pesanan lama direkonstruksi dari total yang tersimpan.
  const savedRate = order && order.totalPriceForeign > 0
    ? Math.round(order.totalPriceIDR / order.totalPriceForeign)
    : defaultRate

  const [customRate, setCustomRate] = useState(savedRate)
  const [custMode, setCustMode] = useState<'existing' | 'new'>('existing')
  const [custId, setCustId] = useState(order?.customerId || customers[0]?.customerId || '')
  const [newCust, setNewCust] = useState({ name: '', phone: '' })
  const [label, setLabel] = useState(order?.label ?? labels[0] ?? '')
  const [buyLocation, setBuyLocation] = useState(order?.buyLocation ?? '')
  const [items, setItems] = useState<ItemDraft[]>(
    order?.items.length ? order.items.map(i => ({ ...i })) : [blankItem()]
  )
  const [shippingFee, setShippingFee] = useState(String(order?.shippingFee ?? 50000))
  const [notes, setNotes] = useState(order?.notes ?? '')
  // Buffer teks selama user mengetik di Harga Final. null = field mengikuti total terhitung.
  const [finalDraft, setFinalDraft] = useState<string | null>(null)

  useEffect(() => {
    if (labels.length > 0 && !label) setLabel(labels[0])
  }, [labels, label])

  const totalForeign = items.reduce((s, i) => s + Number(i.pricePerItem) * Number(i.quantity), 0)
  const totalIDR = Math.round(totalForeign * customRate)

  // Harga Final = total tagihan. Mengubahnya berarti menetapkan total, lalu
  // ongkir/jasa dihitung mundur sebagai selisih terhadap total harga item.
  const draftFinal = finalDraft !== null && finalDraft !== '' ? Number(digitsOnly(finalDraft)) : null
  const pendingShipping = draftFinal !== null ? draftFinal - totalIDR : null
  // Nilai efektif: draft yang sedang diketik menang atas state tersimpan.
  const effShipping = pendingShipping ?? Number(shippingFee)
  const effGrand = totalIDR + effShipping
  const commitFinal = () => {
    if (pendingShipping !== null) setShippingFee(String(pendingShipping))
    setFinalDraft(null)
  }

  const addItem = () => setItems(prev => [...prev, blankItem()])
  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx))
  const setItem = (idx: number, field: string, val: string | number) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it))

  const handleSave = (asDraft = false) => {
    const coercedItems = items.map(i => ({
      ...i,
      quantity: Number(i.quantity),
      pricePerItem: Number(i.pricePerItem),
    }))

    if (isEdit) {
      // Status draft tidak diubah dari sini — form edit tidak punya tombol draft.
      const updates: Partial<Order> = {
        customerId: custId,
        customerName: customers.find(c => c.customerId === custId)?.name || order!.customerName,
        label, buyLocation, items: coercedItems,
        totalPriceForeign: totalForeign, totalPriceIDR: totalIDR,
        shippingFee: effShipping, grandTotalIDR: effGrand, notes,
      }
      // Total berubah → sisa tagihan DP ikut menyesuaikan.
      if (order!.paymentStatus === 'DP') updates.remainingAmount = effGrand - (order!.dpAmount ?? 0)
      updateOrder(order!.orderId, updates)
      onSaved?.(false)
      onClose()
      return
    }

    let finalCustId = custId
    let custName = ''
    if (custMode === 'new') {
      const nc = addCustomer({ name: newCust.name, phone: newCust.phone, instagram: '', city: '', notes: '' })
      finalCustId = nc.customerId
      custName = newCust.name
    } else {
      custName = customers.find(c => c.customerId === custId)?.name || ''
    }
    addOrder({ batchId, customerId: finalCustId, customerName: custName, label, buyLocation, items: coercedItems, totalPriceForeign: totalForeign, totalPriceIDR: totalIDR, shippingFee: effShipping, grandTotalIDR: effGrand, sellerStatus: 'PENDING', paymentStatus: 'PENDING', dpAmount: null, remainingAmount: null, notes, isDraft: asDraft })
    onSaved?.(asDraft)
    onClose()
  }

  const valid = (isEdit || custMode === 'existing' ? !!custId : (!!newCust.name && !!newCust.phone))
    && items.every(i => i.itemName && Number(i.pricePerItem) > 0)

  return (
    <Modal open onClose={onClose} title={isEdit ? 'Edit Pesanan' : 'Tambah Pesanan Baru'} size="lg"
      footer={
        <>
          <Btn variant="secondary" onClick={onClose}>Batal</Btn>
          {!isEdit && (
            <Btn variant="secondary" onClick={() => handleSave(true)} disabled={!valid}
              icon={<Icon n="edit" size={15} />}>Simpan sebagai Draft</Btn>
          )}
          <Btn onClick={() => handleSave(false)} disabled={!valid}>{isEdit ? 'Simpan Perubahan' : 'Simpan Pesanan'}</Btn>
        </>
      }>
      <div className="flex flex-col gap-4">
        {/* Customer */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Pelanggan</div>
          {!isEdit && (
            <div className="flex gap-2 mb-3">
              {(['existing', 'new'] as const).map(m => (
                <button key={m} onClick={() => setCustMode(m)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${custMode === m ? 'bg-[#4845D2] text-white border-[#4845D2]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                  {m === 'existing' ? 'Pelanggan Lama' : '+ Pelanggan Baru'}
                </button>
              ))}
            </div>
          )}
          {isEdit || custMode === 'existing' ? (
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
                  value={item.pricePerItem !== '' && item.pricePerItem !== undefined ? groupNum(Number(item.pricePerItem)) : ''}
                  onChange={e => setItem(idx, 'pricePerItem', reformatNumberInput(e.target, 6))}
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

        {/* Selama Harga Final diketik, field ini menampilkan hasil hitung mundurnya. */}
        <Input label="Ongkir / Biaya Jasa (IDR)" type="number"
          value={finalDraft !== null ? String(effShipping) : shippingFee}
          onChange={e => setShippingFee(e.target.value)} />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Harga Final (IDR)</label>
          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#4845D2]/25 focus-within:border-[#4845D2] bg-white">
            <span className="px-3 py-2 text-sm text-gray-400 bg-gray-50 border-r border-gray-200 shrink-0">Rp</span>
            <input
              type="text" inputMode="numeric"
              className="w-full min-w-0 px-3 py-2 text-sm focus:outline-none"
              value={finalDraft ?? groupNum(effGrand)}
              placeholder={groupNum(effGrand)}
              onChange={e => {
                const raw = reformatNumberInput(e.target, 12)
                setFinalDraft(raw === '' ? '' : groupNum(Number(raw)))
              }}
              onBlur={commitFinal}
              onKeyDown={e => {
                if (e.key === 'Enter') { e.preventDefault(); commitFinal(); e.currentTarget.blur() }
                if (e.key === 'Escape') setFinalDraft(null)
              }}
            />
          </div>
          {pendingShipping !== null && pendingShipping !== Number(shippingFee) ? (
            <div className="text-xs text-[#4845D2] flex items-center gap-1.5">
              <Icon n="refresh" size={12} />Ongkir / jasa jadi {fmtIDR(pendingShipping)}
            </div>
          ) : Number(shippingFee) < 0 ? (
            <div className="text-xs text-amber-600 flex items-center gap-1.5">
              <Icon n="info" size={12} />Di bawah total item — selisih jadi diskon
            </div>
          ) : (
            <div className="text-xs text-gray-400">Ubah untuk menghitung ongkir otomatis</div>
          )}
        </div>
        <Textarea label="Catatan" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Warna, ukuran, atau catatan khusus..." rows={2} />

        <div className="bg-gray-50 rounded-xl p-4 text-sm">
          <div className="flex justify-between text-gray-500 mb-1"><span>Total Harga ({country.currency})</span><span className="font-medium text-gray-900">{fmtForeign(totalForeign, sym)}</span></div>
          <div className="flex justify-between text-gray-500 mb-1"><span>Total Harga (IDR) @{customRate}</span><span className="font-medium text-gray-900">{fmtIDR(totalIDR)}</span></div>
          <div className="flex justify-between text-gray-500 mb-2"><span>Ongkir / Jasa</span><span className="font-medium text-gray-900">{fmtIDR(effShipping)}</span></div>
          <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900"><span>Total Tagihan</span><span className="text-[#4845D2]">{fmtIDR(effGrand)}</span></div>
          {isEdit && order!.paymentStatus === 'DP' && (
            <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between text-gray-500">
              <span>Sisa Tagihan (setelah DP {fmtIDR(order!.dpAmount ?? 0)})</span>
              <span className="font-medium text-red-500">{fmtIDR(effGrand - (order!.dpAmount ?? 0))}</span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
