'use client'

import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Avatar, Badge, DraftBadge, Icon, Divider, Textarea, Modal, Input, Toast } from '@/components/ui'
import { OrderFormModal } from '@/components/OrderFormModal'
import { fmtIDR, fmtForeign, fmtDate } from '@/lib/utils'

type NavigateTo = (p: { id: string; [k: string]: string }) => void

export function OrderDetailPage({ orderId, activePage, onNavigate, navigateTo }: {
  orderId: string
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const orders = useAppStore(s => s.orders)
  const updateOrder = useAppStore(s => s.updateOrder)
  const deleteOrder = useAppStore(s => s.deleteOrder)
  const activeBatch = useAppStore(s => s.batches.find(b => b.batchId === s.activeBatchId))
  const getBatchCountry = useAppStore(s => s.getBatchCountry)

  const order = orders.find(o => o.orderId === orderId)
  const country = order ? getBatchCountry(order.batchId) : { symbol: '¥', currency: 'JPY', name: 'Jepang', flag: '🇯🇵', code: 'JP', rateToIDR: 107 }
  const sym = country.symbol

  const [showDelete, setShowDelete] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [dpInput, setDpInput] = useState<number | string>('')
  const [notesVal, setNotesVal] = useState('')
  const [editNotes, setEditNotes] = useState(false)
  const [pendingSeller, setPendingSeller] = useState<string | null>(null)
  const [pendingPay, setPendingPay] = useState<string | null>(null)
  const [toast, setToast] = useState({ visible: false, message: '' })
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [showReceiptFull, setShowReceiptFull] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (order) { setDpInput(order.dpAmount || ''); setNotesVal(order.notes || ''); setPendingSeller(null); setPendingPay(null) }
  }, [orderId])

  if (!order) {
    return (
      <AppShell activePage={activePage} onNavigate={onNavigate} title="Pesanan">
        <Card><div className="text-center py-16 text-gray-400">Pesanan tidak ditemukan.</div></Card>
      </AppShell>
    )
  }

  const isReadOnly = activeBatch?.status === 'CLOSED'
  const activeSeller = pendingSeller ?? order.sellerStatus
  const activePay = pendingPay ?? order.paymentStatus
  const hasChanges = pendingSeller !== null || pendingPay !== null

  const showToast = (msg: string) => {
    setToast({ visible: true, message: msg })
    setTimeout(() => setToast({ visible: false, message: '' }), 2500)
  }

  const saveStatuses = () => {
    const updates: Record<string, unknown> = {}
    if (pendingSeller !== null) updates.sellerStatus = pendingSeller
    if (pendingPay !== null) {
      updates.paymentStatus = pendingPay
      if (pendingPay === 'DP') { updates.dpAmount = Number(dpInput) || 0; updates.remainingAmount = order.grandTotalIDR - (Number(dpInput) || 0) }
      else { updates.dpAmount = null; updates.remainingAmount = null }
    }
    updateOrder(orderId, updates)
    setPendingSeller(null); setPendingPay(null)
    showToast('Status berhasil disimpan')
  }

  const saveNotes = () => { updateOrder(orderId, { notes: notesVal }); setEditNotes(false); showToast('Catatan disimpan') }

  const handleReceiptUpload = (file: File) => {
    setUploadProgress(0)
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const MAX = 1000
      const scale = Math.min(1, MAX / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const base64 = canvas.toDataURL('image/jpeg', 0.75)
      updateOrder(orderId, { receiptImageUrl: base64 })
      setUploadProgress(null)
      showToast('Foto struk berhasil disimpan')
    }
    img.onerror = () => { URL.revokeObjectURL(url); setUploadProgress(null); showToast('Gagal memproses foto') }
    img.src = url
  }

  const handleRemoveReceipt = () => {
    updateOrder(orderId, { receiptImageUrl: undefined })
    showToast('Foto struk dihapus')
  }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate}
      title="Detail Pesanan"
      subtitle={`#${order.orderId} · ${fmtDate(order.createdAt)}`}
      actions={
        <div className="flex gap-2">
          <Btn variant="secondary" size="sm" icon={<Icon n="chevleft" size={15} />} onClick={() => onNavigate('/orders')}>Kembali</Btn>
          {!isReadOnly && <Btn variant="secondary" size="sm" icon={<Icon n="edit" size={15} />} onClick={() => setShowEdit(true)}>Edit</Btn>}
          {!isReadOnly && <Btn variant="danger" size="sm" icon={<Icon n="trash" size={15} />} onClick={() => setShowDelete(true)}>Hapus</Btn>}
        </div>
      }
    >
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Left: main info */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name={order.customerName} size="lg" />
              <div>
                <div className="font-bold text-gray-900 text-lg">{order.customerName}</div>
                <div className="flex items-center gap-2 mt-1">
                  {order.isDraft && <DraftBadge />}
                  <Badge variant="purple">{order.label}</Badge>
                  {order.buyLocation && <Badge variant="default"><Icon n="mappin" size={11} />{order.buyLocation}</Badge>}
                  <span className="text-xs text-gray-400">{fmtDate(order.createdAt)}</span>
                </div>
              </div>
            </div>
            <Divider />
            <div className="text-sm font-semibold text-gray-700 mb-3">Item Pesanan</div>
            <div className="flex flex-col gap-2">
              {order.items.map((it, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{it.itemName}</div>
                    <div className="text-xs text-gray-400">{fmtForeign(it.pricePerItem, sym)} × {it.quantity}</div>
                  </div>
                  <div className="text-sm font-semibold text-gray-900">{fmtForeign(it.pricePerItem * it.quantity, sym)}</div>
                </div>
              ))}
            </div>
            <Divider />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Total ({country.currency})</span>
                <span className="font-medium text-gray-900">{fmtForeign(order.totalPriceForeign, sym)}</span>
              </div>
              <div className="flex justify-between text-gray-500 items-center">
                <span className="flex items-center gap-1.5">Total (IDR)
                  <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-500 text-xs font-semibold px-1.5 py-0.5 rounded-lg border border-indigo-100">
                    <Icon n="refresh" size={10} />{sym}1 = Rp {order.totalPriceForeign > 0 ? (order.totalPriceIDR / order.totalPriceForeign).toFixed(0) : 0}
                  </span>
                </span>
                <span className="font-medium text-gray-900">{fmtIDR(order.totalPriceIDR)}</span>
              </div>
              <div className="flex justify-between text-gray-500"><span>Ongkir / Jasa</span><span className="font-medium text-gray-900">{fmtIDR(order.shippingFee)}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-100 text-gray-900"><span>Total Tagihan</span><span className="text-[#4845D2]">{fmtIDR(order.grandTotalIDR)}</span></div>
            </div>
          </Card>

          {/* Notes */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-gray-700 text-sm">Catatan Admin</div>
              {!isReadOnly && !editNotes && <Btn variant="ghost" size="xs" icon={<Icon n="edit" size={13} />} onClick={() => { setNotesVal(order.notes || ''); setEditNotes(true) }}>Edit</Btn>}
            </div>
            {editNotes ? (
              <div className="flex flex-col gap-2">
                <Textarea value={notesVal} onChange={e => setNotesVal(e.target.value)} rows={3} placeholder="Tambahkan catatan..." />
                <div className="flex gap-2">
                  <Btn size="sm" onClick={saveNotes}>Simpan</Btn>
                  <Btn variant="secondary" size="sm" onClick={() => setEditNotes(false)}>Batal</Btn>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">{order.notes || <span className="italic text-gray-300">Tidak ada catatan.</span>}</p>
            )}
          </Card>

          {/* Receipt */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-gray-700 text-sm">Foto Struk</div>
              {order.receiptImageUrl && !isReadOnly && (
                <Btn variant="ghost" size="xs" icon={<Icon n="trash" size={13} />} onClick={handleRemoveReceipt} className="text-red-400">Hapus</Btn>
              )}
            </div>

            {order.receiptImageUrl ? (
              <>
                <img
                  src={order.receiptImageUrl}
                  alt="Foto struk"
                  className="w-full rounded-xl object-cover cursor-pointer max-h-72"
                  onClick={() => setShowReceiptFull(true)}
                />
                {!isReadOnly && (
                  <button
                    className="mt-2 w-full text-xs text-center text-gray-400 hover:text-[#4845D2] transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >Ganti foto</button>
                )}
              </>
            ) : (
              <button
                className="w-full border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center gap-2 text-gray-400 hover:border-[#4845D2]/40 hover:bg-indigo-50/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => !isReadOnly && fileInputRef.current?.click()}
                disabled={isReadOnly || uploadProgress !== null}
              >
                {uploadProgress !== null ? (
                  <>
                    <div className="w-10 h-10 rounded-full border-2 border-[#4845D2]/20 border-t-[#4845D2] animate-spin" />
                    <div className="text-sm text-[#4845D2] font-medium">Mengupload... {uploadProgress}%</div>
                  </>
                ) : (
                  <>
                    <Icon n="camera" size={28} />
                    <div className="text-sm">Foto / upload struk pembelian</div>
                    {!isReadOnly && <div className="text-xs text-gray-300">Ketuk untuk ambil foto atau pilih file</div>}
                  </>
                )}
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleReceiptUpload(f); e.target.value = '' }}
            />
          </Card>
        </div>

        {/* Right: status */}
        <div className="flex flex-col gap-4">
          {order.isDraft && (
            <Card className="border-gray-800/15 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <DraftBadge />
                <span className="text-sm font-semibold text-gray-700">Belum jadi pesanan</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">
                Nominalnya tidak dihitung di profit, pendapatan, maupun total belanja pelanggan.
              </p>
              {!isReadOnly && (
                <Btn size="sm" className="w-full" icon={<Icon n="check" size={15} />}
                  onClick={() => { updateOrder(orderId, { isDraft: false }); showToast('Draft jadi pesanan') }}>
                  Jadikan Pesanan
                </Btn>
              )}
            </Card>
          )}

          <Card>
            <div className="font-semibold text-gray-700 text-sm mb-3">Status Pembelian</div>
            <div className="flex flex-col gap-2">
              {(['PENDING', 'PURCHASED'] as const).map(s => (
                <button key={s} onClick={() => !isReadOnly && setPendingSeller(s)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                    activeSeller === s
                      ? (s === 'PURCHASED' ? 'border-emerald-500 bg-emerald-50' : 'border-amber-400 bg-amber-50')
                      : 'border-gray-100 hover:border-gray-200'
                  } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    activeSeller === s
                      ? (s === 'PURCHASED' ? 'border-emerald-500 bg-emerald-500' : 'border-amber-400 bg-amber-400')
                      : 'border-gray-300'
                  }`}>
                    {activeSeller === s && <Icon n="check" size={10} className="text-white" />}
                  </div>
                  <div>
                    <div className={`text-sm font-semibold ${activeSeller === s ? (s === 'PURCHASED' ? 'text-emerald-700' : 'text-amber-700') : 'text-gray-600'}`}>
                      {s === 'PENDING' ? 'Belum Dibeli' : 'Sudah Dibeli'}
                    </div>
                    <div className="text-xs text-gray-400">{s === 'PENDING' ? 'Item belum dibeli' : 'Item sudah dibeli'}</div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="font-semibold text-gray-700 text-sm mb-3">Status Pembayaran</div>
            <div className="flex flex-col gap-2">
              {(['PENDING', 'DP', 'PAID'] as const).map(s => (
                <button key={s} onClick={() => !isReadOnly && setPendingPay(s)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                    activePay === s
                      ? (s === 'PAID' ? 'border-emerald-500 bg-emerald-50' : s === 'DP' ? 'border-sky-400 bg-sky-50' : 'border-red-400 bg-red-50')
                      : 'border-gray-100 hover:border-gray-200'
                  } ${isReadOnly ? 'cursor-default' : 'cursor-pointer'}`}>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    activePay === s
                      ? (s === 'PAID' ? 'border-emerald-500 bg-emerald-500' : s === 'DP' ? 'border-sky-400 bg-sky-400' : 'border-red-400 bg-red-400')
                      : 'border-gray-300'
                  }`}>
                    {activePay === s && <Icon n="check" size={10} className="text-white" />}
                  </div>
                  <div className="text-sm font-semibold text-gray-700">
                    {s === 'PENDING' ? 'Belum Bayar' : s === 'DP' ? 'Down Payment' : 'Lunas'}
                  </div>
                </button>
              ))}
            </div>

            {activePay === 'DP' && !isReadOnly && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <Input label="Jumlah DP (IDR)" type="number" value={dpInput as number} onChange={e => setDpInput(e.target.value)} />
              </div>
            )}
            {activePay === 'DP' && (
              <div className="mt-3 bg-sky-50 rounded-xl p-3 text-sm">
                <div className="flex justify-between text-sky-600 mb-1"><span>DP Masuk</span><span className="font-bold">{fmtIDR(Number(dpInput) || order.dpAmount || 0)}</span></div>
                <div className="flex justify-between text-red-600"><span>Sisa Tagihan</span><span className="font-bold">{fmtIDR(order.grandTotalIDR - (Number(dpInput) || order.dpAmount || 0))}</span></div>
              </div>
            )}
          </Card>

          {!isReadOnly && (
            <Btn onClick={saveStatuses} disabled={!hasChanges} size="lg" className="w-full"
              variant={hasChanges ? 'primary' : 'secondary'} icon={<Icon n="check" size={16} />}>
              {hasChanges ? 'Simpan Perubahan' : 'Belum Ada Perubahan'}
            </Btn>
          )}
          {hasChanges && (
            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
              <Icon n="info" size={13} className="shrink-0" />Ada perubahan yang belum disimpan
            </div>
          )}
        </div>
      </div>

      <Toast message={toast.message} visible={toast.visible} />

      {showReceiptFull && order.receiptImageUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setShowReceiptFull(false)}>
          <img src={order.receiptImageUrl} alt="Foto struk" className="max-w-full max-h-full rounded-xl object-contain" />
          <button className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors">
            <Icon n="close" size={18} />
          </button>
        </div>
      )}

      {showEdit && (
        <OrderFormModal order={order} onClose={() => setShowEdit(false)} onSaved={() => showToast('Pesanan berhasil diperbarui')} />
      )}

      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Hapus Pesanan" size="sm"
        footer={<><Btn variant="secondary" onClick={() => setShowDelete(false)}>Batal</Btn><Btn variant="danger" onClick={() => { deleteOrder(orderId); onNavigate('/orders') }}>Hapus</Btn></>}>
        <p className="text-sm text-gray-600">Pesanan dari <strong>{order.customerName}</strong> akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      </Modal>
    </AppShell>
  )
}
