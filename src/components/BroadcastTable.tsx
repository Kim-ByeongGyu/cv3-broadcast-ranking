import { BROADCAST_TYPE_META } from '../constants/broadcastTypes'
import type { Broadcast, BroadcastType } from '../types/broadcast'
import { formatMetric, parseBroadcastAt } from '../utils/broadcastFormatters'

interface BroadcastTableProps {
  type: BroadcastType
  broadcasts: Broadcast[]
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
