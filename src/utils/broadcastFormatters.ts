const weekdays = ['일', '월', '화', '수', '목', '금', '토']
const compactUnits = [
  { value: 10_000_000_000_000_000, symbol: '경' },
  { value: 1_000_000_000_000, symbol: '조' },
  { value: 100_000_000, symbol: '억' },
  { value: 10_000, symbol: '만' },
  { value: 1, symbol: '' },
]

function getUnformattedBroadcastAt(value: string) {
  return { date: value, time: '', dateTime: undefined }
}

export function parseBroadcastAt(value: string) {
  const normalized = value.length === 10 ? `20${value}` : value

  // 수집기가 검증한 스냅샷을 사용하지만, 수동 수정된 데이터도 화면을 깨뜨리지 않게 보호합니다.
  if (!/^\d{12}$/.test(normalized)) return getUnformattedBroadcastAt(value)

  const year = Number(normalized.slice(0, 4))
  const month = Number(normalized.slice(4, 6))
  const day = Number(normalized.slice(6, 8))
  const hour = Number(normalized.slice(8, 10))
  const minute = Number(normalized.slice(10, 12))
  const date = new Date(year, month - 1, day)
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    hour >= 0 &&
    hour <= 23 &&
    minute >= 0 &&
    minute <= 59

  if (!isValidDate) return getUnformattedBroadcastAt(value)

  const paddedMonth = String(month).padStart(2, '0')
  const paddedDay = String(day).padStart(2, '0')
  const paddedHour = String(hour).padStart(2, '0')
  const paddedMinute = String(minute).padStart(2, '0')

  return {
    date: `${String(year).slice(2)}.${paddedMonth}.${paddedDay} (${weekdays[date.getDay()]})`,
    time: `${paddedHour}:${paddedMinute}`,
    dateTime: `${year}-${paddedMonth}-${paddedDay}T${paddedHour}:${paddedMinute}`,
  }
}

export function formatMetric(value: number | null) {
  if (value === null) return '-'

  const unit =
    compactUnits.find(({ value: unitValue }) => unitValue <= Math.abs(value)) ??
    compactUnits[compactUnits.length - 1]
  const compactValue = value / unit.value
  const maximumFractionDigits = compactValue < 10 ? 2 : compactValue < 100 ? 1 : 0
  const roundedValue = Number(compactValue.toFixed(maximumFractionDigits))

  return `${roundedValue.toLocaleString('ko-KR')}${unit.symbol}`
}
