'use client'

import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAppStore } from '@/stores/app-store'

export function useAuthSync() {
  const setAuthed = useAppStore(s => s.setAuthed)
  const setAuthChecked = useAppStore(s => s.setAuthChecked)
  const setLoading = useAppStore(s => s.setLoading)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setAuthed(true)
      } else {
        setAuthed(false)
        setLoading(true) // reset data loader for next login
      }
      setAuthChecked(true) // first check done — stop showing splash
    })
    return () => unsub()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
