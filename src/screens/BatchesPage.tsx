'use client'

import { useState } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Icon, Badge, EmptyState, Modal, Input, Textarea } from '@/components/ui'
import { fmtIDR, fmtDate } from '@/lib/utils'
import { COUNTRIES, getCountryByCode, LIVE_RATES } from '@/domain/types'

type NavigateTo = (p: { id: string; [k: string]: string }) => void

function CountryPicker({ label, value, onChange }: { label?: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const selected = getCountryByCode(value)
  return (
    <div className="flex flex-col gap-1.5">
      {label && <div className="text-sm font-medium text-gray-700">{label}<span className="text-red-500 ml-0.5">*</span></div>}
      <div className="relative">
        <button type="button" onClick={() => setOpen(o => !o)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4845D2]/25 focus:border-[#4845D2] transition text-left">
          <span className="text-xl leading-none">{selected.flag}</span>
          <span className="flex-1 font-medium text-gray-900">{selected.name}</span>
          <span className="text-xs font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-lg">{selected.currency}</span>
          <Icon n="chevdown" size={14} className={`text-gray-400 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
              {COUNTRIES.map(c => (
                <button key={c.code} type="button"
                  onClick={() => { onChange(c.code); setOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-gray-50 transition-colors ${value === c.code ? 'bg-indigo-50/60' : ''}`}>
                  <span className="text-xl leading-none">{c.flag}</span>
                  <span className={`flex-1 ${value === c.code ? 'font-semibold text-[#4845D2]' : 'text-gray-700'}`}>{c.name}</span>
                  <span className="text-xs text-gray-400 font-mono">{c.currency}</span>
                  <span className="text-xs text-gray-400">Rp {c.rateToIDR.toLocaleString('id-ID')}</span>
                  {value === c.code && <Icon n="check" size={14} className="text-[#4845D2] shrink-0" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function BatchesPage({ activePage, onNavigate, navigateTo }: {
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const batches = useAppStore(s => s.batches)
  const calcBatchProfit = useAppStore(s => s.calcBatchProfit)
  const addBatch = useAppStore(s => s.addBatch)
  const setActiveBatchId = useAppStore(s => s.setActiveBatchId)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', country: 'JP', customRate: '', departureDate: '', returnDate: '', notes: '' })

  const handleCreate = () => {
    if (!form.name.trim()) return
    const nb = addBatch({ ...form, customRate: form.customRate ? Number(form.customRate) : undefined })
    setShowCreate(false)
    setForm({ name: '', country: 'JP', customRate: '', departureDate: '', returnDate: '', notes: '' })
    navigateTo({ id: 'batchDetail', batchId: nb.batchId })
  }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title="Trip & Batch" subtitle="Kelola semua trip jastip Anda"
      actions={<Btn size="sm" icon={<Icon n="plus" size={15} />} onClick={() => setShowCreate(true)}>Buat Batch</Btn>}>

      <div className="grid gap-4">
        {batches.length === 0 && (
          <Card><EmptyState icon="✈️" title="Belum ada batch" desc="Buat batch pertama Anda untuk mulai mencatat pesanan."
            action={<Btn onClick={() => setShowCreate(true)}>Buat Batch</Btn>} /></Card>
        )}
        {batches.map(b => {
          const p = calcBatchProfit(b.batchId)
          const c = getCountryByCode(b.country || 'JP')
          const isActive = b.status === 'ACTIVE'
          return (
            <Card key={b.batchId} padding={false} onClick={() => { setActiveBatchId(b.batchId); navigateTo({ id: 'batchDetail', batchId: b.batchId }) }}>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={isActive ? 'success' : 'default'}>{isActive ? 'AKTIF' : 'SELESAI'}</Badge>
                      <span className="text-sm">{c.flag}</span>
                      <span className="text-xs text-gray-400 font-medium">{c.name} · {c.currency}</span>
                    </div>
                    <div className="font-bold text-gray-900 text-base">{b.name}</div>
                    {(b.departureDate || b.returnDate) && (
                      <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        <Icon n="plane" size={12} />{fmtDate(b.departureDate)} — {fmtDate(b.returnDate)}
                      </div>
                    )}
                  </div>
                  <Icon n="chevright" size={18} className="text-gray-300 mt-1 shrink-0" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Pesanan', value: p.orderCount, green: false, amber: false },
                    { label: 'Potensi Profit', value: fmtIDR(p.potentialProfit), green: true, amber: false },
                    { label: 'Terkumpul', value: fmtIDR(p.collected), green: false, amber: false },
                    { label: 'Sisa Tagihan', value: fmtIDR(p.outstanding), green: false, amber: p.outstanding > 0 },
                  ].map(stat => (
                    <div key={stat.label} className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xs text-gray-400">{stat.label}</div>
                      <div className={`text-sm font-bold mt-0.5 ${stat.green ? 'text-emerald-600' : stat.amber ? 'text-amber-600' : 'text-gray-900'}`}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Buat Batch Baru"
        footer={<><Btn variant="secondary" onClick={() => setShowCreate(false)}>Batal</Btn><Btn onClick={handleCreate} disabled={!form.name.trim()}>Simpan</Btn></>}>
        <div className="flex flex-col gap-4">
          <Input label="Nama Batch" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="cth. April 2026 Trip" required />
          <CountryPicker label="Negara Tujuan" value={form.country} onChange={v => setForm(f => ({ ...f, country: v, customRate: '' }))} />
          {(() => {
            const c = getCountryByCode(form.country)
            const liveRate = c.rateToIDR
            const displayRate = form.customRate !== '' ? form.customRate : liveRate
            return (
              <div className="flex flex-col gap-1.5 -mt-1">
                <label className="text-sm font-medium text-gray-700">Kurs {c.currency} → IDR</label>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#4845D2]/25 focus-within:border-[#4845D2] bg-white">
                  <span className="px-3 py-2 text-sm text-gray-400 bg-gray-50 border-r border-gray-200 shrink-0">{c.symbol}1 =</span>
                  <input type="number" value={displayRate}
                    onChange={e => setForm(f => ({ ...f, customRate: e.target.value }))}
                    className="flex-1 px-3 py-2 text-sm focus:outline-none" />
                  <span className="px-3 py-2 text-sm text-gray-400 bg-gray-50 border-l border-gray-200 shrink-0">IDR</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                    Kurs live saat ini: {c.symbol}1 = Rp {liveRate.toLocaleString('id-ID')}
                  </span>
                  {form.customRate !== '' && Number(form.customRate) !== liveRate && (
                    <button type="button" onClick={() => setForm(f => ({ ...f, customRate: '' }))}
                      className="text-xs text-[#4845D2] font-medium hover:underline flex items-center gap-1">
                      <Icon n="refresh" size={11} />Pakai live
                    </button>
                  )}
                </div>
              </div>
            )
          })()}
          <div className="grid grid-cols-2 gap-3">
            <Input label="Tanggal Berangkat" type="date" value={form.departureDate} onChange={e => setForm(f => ({ ...f, departureDate: e.target.value }))} />
            <Input label="Tanggal Pulang" type="date" value={form.returnDate} onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))} />
          </div>
          <Textarea label="Catatan" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Fokus kategori apa, catatan trip..." />
        </div>
      </Modal>
    </AppShell>
  )
}
