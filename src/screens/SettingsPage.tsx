'use client'

import { AppShell } from '@/components/layout/AppShell'
import { Card, Icon } from '@/components/ui'
import { COUNTRIES, LIVE_RATES } from '@/domain/types'

export function SettingsPage({ activePage, onNavigate }: {
  activePage: string
  onNavigate: (href: string) => void
}) {
  const ratesLastUpdated = '23 Apr 2026, 08:00'

  return (
    <AppShell activePage={activePage} onNavigate={onNavigate} title="Informasi" subtitle="Kurs valuta asing & info aplikasi">
      <div className="max-w-2xl flex flex-col gap-5">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <Icon n="refresh" size={18} className="text-[#4845D2]" />
              </div>
              <div>
                <div className="font-bold text-gray-900">Kurs Valuta Asing → IDR</div>
                <div className="text-xs text-gray-400">Diperbarui otomatis · {ratesLastUpdated}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-xl font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />Live
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {COUNTRIES.map(c => (
              <div key={c.code}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50/40 transition-colors border border-transparent hover:border-indigo-100">
                <span className="text-2xl leading-none">{c.flag}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-900">{c.name}</div>
                  <div className="text-xs text-gray-400">{c.currency}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-gray-900">
                    {c.symbol}1 <span className="text-gray-400 font-normal">=</span> Rp {LIVE_RATES[c.currency].toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2 text-xs text-indigo-600 bg-indigo-50 rounded-xl p-3 border border-indigo-100">
            <Icon n="info" size={14} className="shrink-0 mt-0.5" />
            Kurs diambil otomatis saat aplikasi dibuka. Kurs yang berlaku untuk setiap pesanan ditentukan oleh negara tujuan batch-nya.
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center">
              <Icon n="info" size={18} className="text-gray-500" />
            </div>
            <div>
              <div className="font-bold text-gray-900">Informasi Aplikasi</div>
              <div className="text-xs text-gray-400">Mire Jastip Admin Panel</div>
            </div>
          </div>
          <div className="flex flex-col gap-0 text-sm divide-y divide-gray-50">
            {[['Versi', 'v1.0.0'], ['Platform', 'Web (Next.js 15)'], ['Database', 'Firebase Firestore'], ['Auth', 'Firebase Authentication']].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5">
                <span className="text-gray-500">{k}</span>
                <span className="font-medium text-gray-700">{v}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
