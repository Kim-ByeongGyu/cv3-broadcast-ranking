export type BroadcastType = 'live' | 'homeShopping'

export interface Broadcast {
  id: string
  rank: number
  title: string
  channel: string
  category: string
  broadcastAt: string
  audienceMetric: number | null
  salesCount: number | null
  revenue: number | null
  productCount: number
}

export interface BroadcastData {
  metadata: {
    source: string
    collectedAt: string
    method?: string
  }
  live: Broadcast[]
  homeShopping: Broadcast[]
}
