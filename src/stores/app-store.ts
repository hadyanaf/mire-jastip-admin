'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  doc, setDoc, updateDoc, deleteDoc, collection, deleteField,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Batch, Order, Customer, BatchProfit, Country } from '@/domain/types'
import { COUNTRIES, LIVE_RATES, getCountryByCode } from '@/domain/types'

// Convert undefined → deleteField() so Firestore removes the field; strip nullish-but-not-undefined safely
function clean<T extends object>(obj: T): object {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, v === undefined ? deleteField() : v])
  )
}

interface AppState {
  authed: boolean
  authChecked: boolean  // true once onAuthStateChanged fires for the first time
  loading: boolean
  batches: Batch[]
  orders: Order[]
  customers: Customer[]
  locations: string[]
  labels: string[]
  activeBatchId: string | null

  setAuthed: (v: boolean) => void
  setAuthChecked: (v: boolean) => void
  setLoading: (v: boolean) => void
  setActiveBatchId: (id: string) => void

  // Called by useFirestoreSync to push real-time data into the store
  setBatches: (batches: Batch[]) => void
  setOrders: (orders: Order[]) => void
  setCustomers: (customers: Customer[]) => void
  setLocations: (locations: string[]) => void
  setLabels: (labels: string[]) => void

  addBatch: (b: Omit<Batch, 'batchId' | 'status' | 'createdAt'>) => Batch
  updateBatch: (id: string, updates: Partial<Batch>) => void
  closeBatch: (id: string) => void
  deleteBatch: (id: string) => void

  addOrder: (o: Omit<Order, 'orderId' | 'createdAt'>) => void
  updateOrder: (id: string, updates: Partial<Order>) => void
  deleteOrder: (id: string) => void

  addCustomer: (c: Omit<Customer, 'customerId' | 'createdAt'>) => Customer
  updateCustomer: (id: string, updates: Partial<Customer>) => void
  deleteCustomer: (id: string) => void

  addLocation: (loc: string) => void
  deleteLocation: (loc: string) => void

  addLabel: (label: string) => void
  deleteLabel: (label: string) => void

  // Derived helpers
  getOrdersForBatch: (batchId: string) => Order[]
  getOrdersForCustomer: (customerId: string) => Order[]
  getOrderCountForCustomer: (customerId: string) => number
  getBatchCountry: (batchId: string) => Country
  getRateForBatch: (batchId: string) => number
  calcBatchProfit: (batchId: string) => BatchProfit
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      authed: false,
      authChecked: false,
      loading: true,
      batches: [],
      orders: [],
      customers: [],
      locations: [],
      labels: [],
      activeBatchId: null,

      setAuthed: (v) => set({ authed: v }),
      setAuthChecked: (v) => set({ authChecked: v }),
      setLoading: (v) => set({ loading: v }),
      setActiveBatchId: (id) => set({ activeBatchId: id }),

      setBatches: (batches) => set({ batches }),
      setOrders: (orders) => set({ orders }),
      setCustomers: (customers) => set({ customers }),
      setLocations: (locations) => set({ locations }),
      setLabels: (labels) => set({ labels }),

      // ── Batches ──────────────────────────────────────────────────────────────
      addBatch: (b) => {
        const nb: Batch = {
          ...b,
          batchId: crypto.randomUUID(),
          status: 'ACTIVE',
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set(s => ({ batches: [nb, ...s.batches], activeBatchId: nb.batchId }))
        setDoc(doc(db, 'batches', nb.batchId), clean(nb)).catch(console.error)
        return nb
      },
      updateBatch: (id, updates) => {
        set(s => ({ batches: s.batches.map(b => b.batchId === id ? { ...b, ...updates } : b) }))
        updateDoc(doc(db, 'batches', id), clean(updates as object)).catch(console.error)
      },
      closeBatch: (id) => {
        set(s => ({ batches: s.batches.map(b => b.batchId === id ? { ...b, status: 'CLOSED' } : b) }))
        updateDoc(doc(db, 'batches', id), { status: 'CLOSED' }).catch(console.error)
      },
      deleteBatch: (id) => {
        set(s => {
          const remaining = s.batches.filter(b => b.batchId !== id)
          return {
            batches: remaining,
            activeBatchId: s.activeBatchId === id ? (remaining[0]?.batchId ?? null) : s.activeBatchId,
          }
        })
        deleteDoc(doc(db, 'batches', id)).catch(console.error)
      },

      // ── Orders ───────────────────────────────────────────────────────────────
      addOrder: (o) => {
        const no: Order = {
          ...o,
          orderId: crypto.randomUUID(),
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set(s => ({ orders: [no, ...s.orders] }))
        setDoc(doc(db, 'orders', no.orderId), clean(no)).catch(console.error)
      },
      updateOrder: (id, updates) => {
        set(s => ({ orders: s.orders.map(o => o.orderId === id ? { ...o, ...updates } : o) }))
        updateDoc(doc(db, 'orders', id), clean(updates as object)).catch(console.error)
      },
      deleteOrder: (id) => {
        set(s => ({ orders: s.orders.filter(o => o.orderId !== id) }))
        deleteDoc(doc(db, 'orders', id)).catch(console.error)
      },

      // ── Customers ────────────────────────────────────────────────────────────
      addCustomer: (c) => {
        const nc: Customer = {
          ...c,
          customerId: crypto.randomUUID(),
          createdAt: new Date().toISOString().slice(0, 10),
        }
        set(s => ({ customers: [nc, ...s.customers] }))
        setDoc(doc(db, 'customers', nc.customerId), clean(nc)).catch(console.error)
        return nc
      },
      updateCustomer: (id, updates) => {
        set(s => ({ customers: s.customers.map(c => c.customerId === id ? { ...c, ...updates } : c) }))
        updateDoc(doc(db, 'customers', id), clean(updates as object)).catch(console.error)
      },
      deleteCustomer: (id) => {
        set(s => ({ customers: s.customers.filter(c => c.customerId !== id) }))
        deleteDoc(doc(db, 'customers', id)).catch(console.error)
      },

      // ── Locations ────────────────────────────────────────────────────────────
      addLocation: (loc: string) => {
        set(s => {
          if (s.locations.includes(loc)) return s
          return { locations: [...s.locations, loc] }
        })
        setDoc(doc(db, 'locations', loc), { name: loc, createdAt: new Date().toISOString().slice(0, 10) }).catch(console.error)
      },
      deleteLocation: (loc: string) => {
        set(s => ({ locations: s.locations.filter(l => l !== loc) }))
        deleteDoc(doc(db, 'locations', loc)).catch(console.error)
      },

      // ── Labels ───────────────────────────────────────────────────────────────
      addLabel: (label: string) => {
        set(s => {
          if (s.labels.includes(label)) return s
          return { labels: [...s.labels, label] }
        })
        setDoc(doc(db, 'labels', label), { name: label, createdAt: new Date().toISOString().slice(0, 10) }).catch(console.error)
      },
      deleteLabel: (label: string) => {
        set(s => ({ labels: s.labels.filter(l => l !== label) }))
        deleteDoc(doc(db, 'labels', label)).catch(console.error)
      },

      // ── Derived ──────────────────────────────────────────────────────────────
      getOrdersForBatch: (batchId) => get().orders.filter(o => o.batchId === batchId),
      getOrdersForCustomer: (customerId) => get().orders.filter(o => o.customerId === customerId),
      // Draft tidak dihitung sebagai pesanan.
      getOrderCountForCustomer: (customerId) =>
        get().orders.filter(o => o.customerId === customerId && !o.isDraft).length,

      getBatchCountry: (batchId) => {
        const batch = get().batches.find(b => b.batchId === batchId)
        return getCountryByCode(batch?.country ?? 'JP')
      },
      getRateForBatch: (batchId) => {
        const batch = get().batches.find(b => b.batchId === batchId)
        if (batch?.customRate) return Number(batch.customRate)
        const country = getCountryByCode(batch?.country ?? 'JP')
        return LIVE_RATES[country.currency] ?? 107
      },

      calcBatchProfit: (batchId) => {
        // Draft dikecualikan dari seluruh angka profit.
        const bOrders = get().orders.filter(o => o.batchId === batchId && !o.isDraft)
        const potentialProfit = bOrders.reduce((s, o) => s + o.shippingFee, 0)
        const totalRevenue = bOrders.reduce((s, o) => s + o.grandTotalIDR, 0)
        const collected =
          bOrders.filter(o => o.paymentStatus === 'PAID').reduce((s, o) => s + o.grandTotalIDR, 0) +
          bOrders.filter(o => o.paymentStatus === 'DP').reduce((s, o) => s + (o.dpAmount ?? 0), 0)
        const outstanding =
          bOrders.filter(o => o.paymentStatus === 'PENDING').reduce((s, o) => s + o.grandTotalIDR, 0) +
          bOrders.filter(o => o.paymentStatus === 'DP').reduce((s, o) => s + (o.remainingAmount ?? 0), 0)
        return { potentialProfit, totalRevenue, collected, outstanding, orderCount: bOrders.length }
      },
    }),
    {
      name: 'mire-jastip-ui',
      // Only persist activeBatchId — auth is handled by Firebase, data by Firestore
      partialize: (s) => ({ activeBatchId: s.activeBatchId }),
    }
  )
)
