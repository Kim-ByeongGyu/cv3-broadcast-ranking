import type { Broadcast } from '../types/broadcast'

interface BroadcastTableProps {
  broadcasts: Broadcast[]
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토']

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

function formatCount(value: number | null) {
  if (value === null) return '-'
  if (value < 100_000) return value.toLocaleString('ko-KR')

  const compact = (value / 10_000).toFixed(1).replace(/\.0$/, '')
  return `${compact}만`
}

function formatRevenue(value: number | null) {
  if (value === null) return '-'

  const tenThousands = value / 10_000
  const maximumFractionDigits = tenThousands < 10 ? 2 : tenThousands < 100 ? 1 : 0

  return `${tenThousands.toLocaleString('ko-KR', { maximumFractionDigits })}만`
}

export function BroadcastTable({ broadcasts }: BroadcastTableProps) {
  return (
    <div className="table-container">
      <table className="broadcast-table">
        <caption className="sr-only">라방 방송 순위</caption>
        <thead>
          <tr>
            <th scope="col">순위</th>
            <th scope="col">방송정보</th>
            <th scope="col">분류</th>
            <th scope="col">방송시간</th>
            <th scope="col">조회수</th>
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
                <td>{formatCount(broadcast.audienceMetric)}</td>
                <td>{formatCount(broadcast.salesCount)}</td>
                <td>{formatRevenue(broadcast.revenue)}</td>
                <td>{broadcast.productCount.toLocaleString('ko-KR')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
