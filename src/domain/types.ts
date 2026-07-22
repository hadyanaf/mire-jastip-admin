export interface Country {
  code: string
  name: string
  flag: string
  currency: string
  symbol: string
  rateToIDR: number
}

export const COUNTRIES: Country[] = [
  { code: 'JP', name: 'Jepang',           flag: '🇯🇵', currency: 'JPY', symbol: '¥',   rateToIDR: 107 },
  { code: 'KR', name: 'Korea Selatan',    flag: '🇰🇷', currency: 'KRW', symbol: '₩',   rateToIDR: 12 },
  { code: 'US', name: 'Amerika Serikat',  flag: '🇺🇸', currency: 'USD', symbol: '$',   rateToIDR: 16200 },
  { code: 'GB', name: 'Inggris',          flag: '🇬🇧', currency: 'GBP', symbol: '£',   rateToIDR: 20500 },
  { code: 'AU', name: 'Australia',        flag: '🇦🇺', currency: 'AUD', symbol: 'A$',  rateToIDR: 10400 },
  { code: 'SG', name: 'Singapura',        flag: '🇸🇬', currency: 'SGD', symbol: 'S$',  rateToIDR: 12100 },
  { code: 'TH', name: 'Thailand',         flag: '🇹🇭', currency: 'THB', symbol: '฿',   rateToIDR: 470 },
  { code: 'EU', name: 'Eropa',            flag: '🇪🇺', currency: 'EUR', symbol: '€',   rateToIDR: 17800 },
  { code: 'CN', name: 'Tiongkok',         flag: '🇨🇳', currency: 'CNY', symbol: 'CN¥', rateToIDR: 2230 },
  { code: 'TR', name: 'Turki',            flag: '🇹🇷', currency: 'TRY', symbol: '₺',   rateToIDR: 490 },
]

export const LABELS = ['Skincare', 'Fashion', 'Electronics', 'Makanan', 'Aksesoris', 'Lainnya']

export const getCountryByCode = (code: string): Country =>
  COUNTRIES.find(c => c.code === code) ?? COUNTRIES[0]

export const LIVE_RATES: Record<string, number> = Object.fromEntries(
  COUNTRIES.map(c => [c.currency, c.rateToIDR])
)

export interface OrderItem {
  itemName: string
  quantity: number
  pricePerItem: number
  productUrl?: string
}

export type SellerStatus = 'PENDING' | 'PURCHASED'
export type PaymentStatus = 'PENDING' | 'DP' | 'PAID'
export type BatchStatus = 'ACTIVE' | 'CLOSED'

export interface Batch {
  batchId: string
  name: string
  country: string
  customRate?: number
  departureDate?: string
  returnDate?: string
  notes?: string
  status: BatchStatus
  createdAt: string
}

export interface Order {
  orderId: string
  batchId: string
  customerId: string
  customerName: string
  label: string
  buyLocation?: string
  items: OrderItem[]
  totalPriceForeign: number
  totalPriceIDR: number
  shippingFee: number
  grandTotalIDR: number
  sellerStatus: SellerStatus
  paymentStatus: PaymentStatus
  dpAmount?: number | null
  remainingAmount?: number | null
  notes?: string
  receiptImageUrl?: string
  /** Draft = belum jadi pesanan sungguhan; nominalnya dikecualikan dari semua agregasi. */
  isDraft?: boolean
  createdAt: string
}

export interface Customer {
  customerId: string
  name: string
  phone: string
  instagram?: string
  city?: string
  notes?: string
  createdAt: string
}

export interface BatchProfit {
  potentialProfit: number
  totalRevenue: number
  collected: number
  outstanding: number
  orderCount: number
}
