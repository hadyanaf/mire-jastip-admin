'use client'

import { useEffect } from 'react'
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAppStore } from '@/stores/app-store'
import type { Batch, Order, Customer } from '@/domain/types'

// Firestore may return Timestamp objects for date fields — always normalize to ISO string
function toDateStr(val: unknown): string {
  if (typeof val === 'string') return val
  if (val instanceof Timestamp) return val.toDate().toISOString().slice(0, 10)
  if (val && typeof val === 'object' && 'toDate' in val) {
    return (val as { toDate: () => Date }).toDate().toISOString().slice(0, 10)
  }
  return ''
}

function normalizeDoc(data: Record<string, unknown>): Record<string, unknown> {
  return { ...data, createdAt: toDateStr(data.createdAt) }
}

export function useFirestoreSync() {
  const authed = useAppStore(s => s.authed)
  const setBatches = useAppStore(s => s.setBatches)
  const setOrders = useAppStore(s => s.setOrders)
  const setCustomers = useAppStore(s => s.setCustomers)
  const setLocations = useAppStore(s => s.setLocations)
  const setLabels = useAppStore(s => s.setLabels)
  const setLoading = useAppStore(s => s.setLoading)
  const setActiveBatchId = useAppStore(s => s.setActiveBatchId)
  const activeBatchId = useAppStore(s => s.activeBatchId)

  useEffect(() => {
    if (!authed) return
    const loaded = { batches: false, orders: false, customers: false, locations: false, labels: false }

    const done = (key: keyof typeof loaded) => {
      loaded[key] = true
      if (loaded.batches && loaded.orders && loaded.customers && loaded.locations && loaded.labels) setLoading(false)
    }

    const unsubBatches = onSnapshot(
      query(collection(db, 'batches'), orderBy('createdAt', 'desc')),
      snap => {
        const batches = snap.docs.map(d => normalizeDoc({ batchId: d.id, ...d.data() }) as unknown as Batch)
        setBatches(batches)
        if (!activeBatchId && batches.length > 0) {
          const id = batches.find(b => b.status === 'ACTIVE')?.batchId ?? batches[0].batchId
          setActiveBatchId(id)
        }
        done('batches')
      },
      (err) => { console.error('batches sync error:', err); done('batches') }
    )

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      snap => {
        setOrders(snap.docs.map(d => normalizeDoc({ orderId: d.id, ...d.data() }) as unknown as Order))
        done('orders')
      },
      (err) => { console.error('orders sync error:', err); done('orders') }
    )

    const unsubCustomers = onSnapshot(
      query(collection(db, 'customers'), orderBy('createdAt', 'desc')),
      snap => {
        setCustomers(snap.docs.map(d => normalizeDoc({ customerId: d.id, ...d.data() }) as unknown as Customer))
        done('customers')
      },
      (err) => { console.error('customers sync error:', err); done('customers') }
    )

    const unsubLocations = onSnapshot(
      query(collection(db, 'locations'), orderBy('name', 'asc')),
      snap => {
        setLocations(snap.docs.map(d => d.data().name as string))
        done('locations')
      },
      (err) => { console.error('locations sync error:', err); done('locations') }
    )

    const unsubLabels = onSnapshot(
      query(collection(db, 'labels'), orderBy('name', 'asc')),
      snap => {
        setLabels(snap.docs.map(d => d.data().name as string))
        done('labels')
      },
      (err) => { console.error('labels sync error:', err); done('labels') }
    )

    return () => {
      unsubBatches()
      unsubOrders()
      unsubCustomers()
      unsubLocations()
      unsubLabels()
    }
  }, [authed]) // eslint-disable-line react-hooks/exhaustive-deps
}
