import { BROADCAST_TYPE_META } from '../constants/broadcastTypes'
import type { Broadcast, BroadcastType } from '../types/broadcast'

interface BroadcastTableProps {
  type: BroadcastType
  broadcasts: Broadcast[]
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토']
const compactUnits = [
  { value: 10_000_000_000_000_000, symbol: '경' },
  { value: 1_000_000_000_000, symbol: '조' },
  { value: 100_000_000, symbol: '억' },
  { value: 10_000, symbol: '만' },
  { value: 1, symbol: '' },
]

function parseBroadcastAt(value: string) {
  const normalized = value.length === 10 ? `20${value}` : value
  const year = Number(normalized.slice(0, 4))
  const month = Number(normalized.slice(4, 6))
  const day = Number(normalized.slice(6, 8))
  const hour = normalized.slice(8, 10)
  const minute = normalized.slice(10, 12)
  const weekday = weekdays[new Date(year, month - 1, day).getDay()]

  return {
    date: `${String(year).slice(2)}.${String(month).padStart(2, '0')}.${String(day).padStart(2, '0')} (${weekday})`,
    time: `${hour}:${minute}`,
    dateTime: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${hour}:${minute}`,
  }
}

function formatMetric(value: number | null) {
  if (value === null) return '-'

  const unit =
    compactUnits.find(({ value: unitValue }) => unitValue <= Math.abs(value)) ??
    compactUnits[compactUnits.length - 1]
  const compactValue = value / unit.value
  const maximumFractionDigits = compactValue < 10 ? 2 : compactValue < 100 ? 1 : 0
  const roundedValue = Number(compactValue.toFixed(maximumFractionDigits))

  return `${roundedValue.toLocaleString('ko-KR')}${unit.symbol}`
}

export function BroadcastTable({ type, broadcasts }: BroadcastTableProps) {
  const { label, audienceLabel } = BROADCAST_TYPE_META[type]

  return (
    <div className="table-container">
      <table className="broadcast-table">
        <caption className="sr-only">{label} 방송 순위</caption>
        <thead>
          <tr>
            <th scope="col">순위</th>
            <th scope="col">방송정보</th>
            <th scope="col">분류</th>
            <th scope="col">방송시간</th>
            <th scope="col">{audienceLabel}</th>
            <th scope="col">판매량</th>
            <th scope="col">매출액</th>
            <th scope="col">상품수</th>
          </tr>
        </thead>
        <tbody>
          {broadcasts.map((broadcast) => {
            const broadcastAt = parseBroadcastAt(broadcast.broadcastAt)

            return (
              <tr key={broadcast.id}>
                <td className="rank">{broadcast.rank}</td>
                <td className="broadcast-info">
                  <span className="broadcast-title" title={broadcast.title}>
                    {broadcast.title}
                  </span>
                  <span className="broadcast-channel">{broadcast.channel}</span>
                </td>
                <td>{broadcast.category}</td>
                <td>
                  <time className="broadcast-time" dateTime={broadcastAt.dateTime}>
                    <span>{broadcastAt.date}</span>
                    <span>{broadcastAt.time}</span>
                  </time>
                </td>
                <td className={broadcast.audienceMetric === null ? 'metric-unavailable' : undefined}>
                  {formatMetric(broadcast.audienceMetric)}
                </td>
                <td>{formatMetric(broadcast.salesCount)}</td>
                <td>{formatMetric(broadcast.revenue)}</td>
                <td>{broadcast.productCount.toLocaleString('ko-KR')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
