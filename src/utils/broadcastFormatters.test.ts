import { describe, expect, it } from 'vitest'
import { formatMetric, parseBroadcastAt } from './broadcastFormatters'

describe('formatMetric', () => {
  it.each([
    [null, '-'],
    [0, '0'],
    [9_999, '9,999'],
    [10_000, '1만'],
    [31_867, '3.19만'],
    [153_620, '15.4만'],
    [104_042_000, '1.04억'],
    [10_000_000_000_000_000, '1경'],
  ])('%s를 %s로 표시한다', (value, expected) => {
    expect(formatMetric(value)).toBe(expected)
  })
})

describe('parseBroadcastAt', () => {
  it('10자리 라방 방송시간을 표시용 날짜로 변환한다', () => {
    expect(parseBroadcastAt('2607221400')).toEqual({
      date: '26.07.22 (수)',
      time: '14:00',
      dateTime: '2026-07-22T14:00',
    })
  })

  it('12자리 홈쇼핑 방송시간을 표시용 날짜로 변환한다', () => {
    expect(parseBroadcastAt('202607221430')).toEqual({
      date: '26.07.22 (수)',
      time: '14:30',
      dateTime: '2026-07-22T14:30',
    })
  })

  it.each(['invalid', '202602301430', '202607222460'])(
    '잘못된 방송시간 %s는 원본을 유지한다',
    (value) => {
      expect(parseBroadcastAt(value)).toEqual({
        date: value,
        time: '',
        dateTime: undefined,
      })
    },
  )
})
