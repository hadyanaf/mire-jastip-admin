'use client'

import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { Icon, Input, Btn } from '@/components/ui'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Email dan password wajib diisi.'); return }
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      // onAuthStateChanged in useAuthSync will set authed=true automatically
    } catch (err: unknown) {
      const code = (err as { code?: string }).code
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Email atau password salah.')
      } else if (code === 'auth/too-many-requests') {
        setError('Terlalu banyak percobaan. Coba lagi nanti.')
      } else {
        setError('Terjadi kesalahan. Coba lagi.')
      }
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#F6F7FB' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-96 p-10 shrink-0" style={{ background: '#12152A' }}>
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-2xl bg-[#4845D2] flex items-center justify-center">
              <Icon n="plane" size={20} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">Mire Jastip</div>
              <div className="text-white/40 text-sm">Admin Panel</div>
            </div>
          </div>
          <div className="space-y-6">
            {[
              { icon: 'package', title: 'Kelola Pesanan', desc: 'Pantau semua pesanan jastip dalam satu tempat.' },
              { icon: 'trending', title: 'Visualisasi Profit', desc: 'Lihat potensi keuntungan setiap trip sebelum berangkat.' },
              { icon: 'users', title: 'Direktori Pelanggan', desc: 'Database pelanggan global dengan riwayat pesanan lengkap.' },
            ].map(f => (
              <div key={f.icon} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon n={f.icon} size={17} className="text-indigo-400" />
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{f.title}</div>
                  <div className="text-white/50 text-xs mt-0.5 leading-relaxed">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="text-white/20 text-xs">© 2026 Mire Jastip · v1.0</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl bg-[#4845D2] flex items-center justify-center">
              <Icon n="plane" size={20} className="text-white" />
            </div>
            <div className="font-bold text-xl text-gray-900">Mire Jastip</div>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Selamat datang</h1>
            <p className="text-gray-500 mt-2 text-sm">Masuk ke akun admin Anda untuk melanjutkan.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Masukkan alamat email" required />
            <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" required />

            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                <Icon n="info" size={15} className="shrink-0" />{error}
              </div>
            )}

            <Btn type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Masuk...
                </span>
              ) : 'Masuk'}
            </Btn>
          </form>

        </div>
      </div>
    </div>
  )
}
