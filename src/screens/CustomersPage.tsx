'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/stores/app-store'
import { AppShell } from '@/components/layout/AppShell'
import { Card, Btn, Avatar, Badge, Icon, EmptyState, SearchInput, Modal, Input, Textarea, Divider, PaymentBadge } from '@/components/ui'
import { fmtIDR, fmtDate } from '@/lib/utils'

type NavigateTo = (p: { id: string; [k: string]: string }) => void

export function CustomersPage({ activePage, onNavigate, navigateTo }: {
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const customers = useAppStore(s => s.customers)
  const getOrderCountForCustomer = useAppStore(s => s.getOrderCountForCustomer)
  const addCustomer = useAppStore(s => s.addCustomer)
  const deleteCustomer = useAppStore(s => s.deleteCustomer)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', instagram: '', city: '', notes: '' })

  const filtered = useMemo(() =>
    customers.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)),
    [customers, search])

  const handleCreate = () => {
    if (!form.name || !form.phone) return
    addCustomer(form)
    setForm({ name: '', phone: '', instagram: '', city: '', notes: '' })
    setShowCreate(false)
  }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate}
      title="Pelanggan" subtitle={`${customers.length} pelanggan terdaftar`}
      actions={<Btn size="sm" icon={<Icon n="plus" size={15} />} onClick={() => setShowCreate(true)}>Tambah Pelanggan</Btn>}>

      <div className="mb-5">
        <SearchInput value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama atau nomor HP..." />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon="👥" title="Tidak ada pelanggan"
            desc={search ? 'Coba kata kunci lain.' : 'Tambahkan pelanggan pertama Anda.'}
            action={<Btn size="sm" onClick={() => setShowCreate(true)}>Tambah Pelanggan</Btn>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map(c => {
            const orderCount = getOrderCountForCustomer(c.customerId)
            return (
              <Card key={c.customerId} padding={false} onClick={() => navigateTo({ id: 'customerDetail', customerId: c.customerId })}>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} size="md" />
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{c.name}</div>
                        {c.city && <div className="text-xs text-gray-400 flex items-center gap-1"><Icon n="mappin" size={11} />{c.city}</div>}
                      </div>
                    </div>
                    <Badge variant={orderCount > 3 ? 'primary' : 'default'}>{orderCount} pesanan</Badge>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="text-xs text-gray-500 flex items-center gap-2"><Icon n="phone" size={12} className="text-gray-300" />{c.phone}</div>
                    {c.instagram && <div className="text-xs text-gray-500 flex items-center gap-2"><Icon n="instagram" size={12} className="text-gray-300" />{c.instagram}</div>}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Tambah Pelanggan Baru"
        footer={<><Btn variant="secondary" onClick={() => setShowCreate(false)}>Batal</Btn><Btn onClick={handleCreate} disabled={!form.name || !form.phone}>Simpan</Btn></>}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Nama Lengkap" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            <Input label="Nomor HP / WA" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Instagram" value={form.instagram} onChange={e => setForm(f => ({ ...f, instagram: e.target.value }))} placeholder="@username" />
            <Input label="Kota" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Jakarta" />
          </div>
          <Textarea label="Catatan" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Preferensi, catatan khusus..." rows={2} />
        </div>
      </Modal>
    </AppShell>
  )
}

export function CustomerDetailPage({ customerId, activePage, onNavigate, navigateTo }: {
  customerId: string
  activePage: string
  onNavigate: (href: string) => void
  navigateTo: NavigateTo
}) {
  const customers = useAppStore(s => s.customers)
  const updateCustomer = useAppStore(s => s.updateCustomer)
  const deleteCustomer = useAppStore(s => s.deleteCustomer)
  const getOrdersForCustomer = useAppStore(s => s.getOrdersForCustomer)

  const customer = customers.find(c => c.customerId === customerId)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<typeof customer>()
  const [showDelete, setShowDelete] = useState(false)

  if (!customer) {
    return (
      <AppShell activePage={activePage} onNavigate={onNavigate} title="Pelanggan">
        <Card><div className="text-center py-16 text-gray-400">Pelanggan tidak ditemukan.</div></Card>
      </AppShell>
    )
  }

  const orders = getOrdersForCustomer(customerId).sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
  const totalSpent = orders.filter(o => !o.isDraft).reduce((s, o) => s + o.grandTotalIDR, 0)

  const startEdit = () => { setForm({ ...customer }); setEditing(true) }
  const saveEdit = () => { if (form) updateCustomer(customerId, form); setEditing(false) }

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title={customer.name} subtitle="Detail pelanggan"
      actions={
        <div className="flex gap-2">
          <Btn variant="secondary" size="sm" icon={<Icon n="chevleft" size={15} />} onClick={() => onNavigate('/customers')}>Kembali</Btn>
          <Btn variant="secondary" size="sm" icon={<Icon n="edit" size={15} />} onClick={startEdit}>Edit</Btn>
          <Btn variant="danger" size="sm" icon={<Icon n="trash" size={15} />} onClick={() => setShowDelete(true)}>Hapus</Btn>
        </div>
      }>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1 flex flex-col gap-4">
          <Card>
            <div className="flex flex-col items-center text-center mb-4">
              <Avatar name={customer.name} size="xl" />
              <div className="font-bold text-gray-900 text-xl mt-3">{customer.name}</div>
              {customer.city && <div className="text-sm text-gray-400 flex items-center gap-1 mt-1"><Icon n="mappin" size={13} />{customer.city}</div>}
            </div>
            <Divider />
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center shrink-0"><Icon n="phone" size={15} className="text-gray-400" /></div>
                <span className="text-gray-700">{customer.phone}</span>
              </div>
              {customer.instagram && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center shrink-0"><Icon n="instagram" size={15} className="text-gray-400" /></div>
                  <span className="text-gray-700">{customer.instagram}</span>
                </div>
              )}
            </div>
            {customer.notes && (
              <><Divider /><div className="text-sm text-gray-500 flex gap-2"><Icon n="note" size={15} className="text-gray-300 shrink-0 mt-0.5" />{customer.notes}</div></>
            )}
            <Divider />
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-3 text-center">
                <div className="text-xl font-bold text-gray-900">{orders.length}</div>
                <div className="text-xs text-gray-400">Pesanan</div>
              </div>
              <div className="bg-indigo-50 rounded-xl p-3 text-center">
                <div className="text-sm font-bold text-indigo-700">{fmtIDR(totalSpent)}</div>
                <div className="text-xs text-gray-400">Total Belanja</div>
              </div>
            </div>
            <div className="text-xs text-gray-300 text-center mt-3">Bergabung {fmtDate(customer.createdAt)}</div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-semibold text-gray-800 mb-3">Riwayat Pesanan ({orders.length})</h2>
          <Card padding={false}>
            {orders.length === 0 ? (
              <div className="p-5"><EmptyState icon="📭" title="Belum ada pesanan" /></div>
            ) : (
              <div className="divide-y divide-gray-50">
                {orders.map(o => (
                  <div key={o.orderId}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50/50 cursor-pointer transition-colors"
                    onClick={() => navigateTo({ id: 'orderDetail', orderId: o.orderId })}
                  >
                    <div className={`w-2 h-2 rounded-full shrink-0 ${o.paymentStatus === 'PAID' ? 'bg-emerald-400' : o.paymentStatus === 'DP' ? 'bg-sky-400' : 'bg-red-400'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{o.items[0]?.itemName}{o.items.length > 1 ? ` +${o.items.length - 1} item` : ''}</div>
                      <div className="text-xs text-gray-400">{o.label} · {fmtDate(o.createdAt)}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-sm font-bold text-gray-900">{fmtIDR(o.grandTotalIDR)}</span>
                      <PaymentBadge status={o.paymentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit Pelanggan"
        footer={<><Btn variant="secondary" onClick={() => setEditing(false)}>Batal</Btn><Btn onClick={saveEdit}>Simpan</Btn></>}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Nama Lengkap" value={form?.name || ''} onChange={e => setForm(f => f ? { ...f, name: e.target.value } : f)} required />
            <Input label="Nomor HP / WA" value={form?.phone || ''} onChange={e => setForm(f => f ? { ...f, phone: e.target.value } : f)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Instagram" value={form?.instagram || ''} onChange={e => setForm(f => f ? { ...f, instagram: e.target.value } : f)} />
            <Input label="Kota" value={form?.city || ''} onChange={e => setForm(f => f ? { ...f, city: e.target.value } : f)} />
          </div>
          <Textarea label="Catatan" value={form?.notes || ''} onChange={e => setForm(f => f ? { ...f, notes: e.target.value } : f)} rows={2} />
        </div>
      </Modal>

      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Hapus Pelanggan" size="sm"
        footer={<><Btn variant="secondary" onClick={() => setShowDelete(false)}>Batal</Btn><Btn variant="danger" onClick={() => { deleteCustomer(customerId); onNavigate('/customers') }}>Hapus</Btn></>}>
        <p className="text-sm text-gray-600">Data pelanggan <strong>{customer.name}</strong> akan dihapus permanen beserta semua riwayatnya.</p>
      </Modal>
    </AppShell>
  )
}
