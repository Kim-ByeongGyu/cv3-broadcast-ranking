import type { BroadcastType } from '../types/broadcast'

interface BroadcastTypeMeta {
  label: string
  audienceLabel: string
  description: string
}

export const BROADCAST_TYPES = ['live', 'homeShopping'] as const satisfies readonly BroadcastType[]

export const BROADCAST_TYPE_META = {
  live: {
    label: '라방',
    audienceLabel: '조회수',
    description: '수집 시점 기준 라방 상위 10개 방송입니다.',
  },
  homeShopping: {
    label: '홈쇼핑',
    audienceLabel: '시청률',
    description: '수집 시점 기준 홈쇼핑 상위 10개 방송입니다.',
  },
} satisfies Record<BroadcastType, BroadcastTypeMeta>
