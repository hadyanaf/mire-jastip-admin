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
    let timeout: NodeJS.Timeout
    try {
      const unsub = onAuthStateChanged(auth, (user) => {
        if (user) {
          setAuthed(true)
        } else {
          setAuthed(false)
          setLoading(true) // reset data loader for next login
        }
        setAuthChecked(true) // first check done — stop showing splash
      })
      timeout = setTimeout(() => {
        setAuthChecked(true) // Fallback: ensure auth is checked after 3s
      }, 3000)
      return () => {
        unsub()
        clearTimeout(timeout)
      }
    } catch (e) {
      console.error('Auth sync error:', e)
      setAuthChecked(true)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
