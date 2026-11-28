import { describe, expect, it } from 'vitest'
import { completedTotal, formatClock, formatDuration, localDayBounds } from '@/services/workTime'
import { at, HOUR, MINUTE } from '../helpers/fakes'

describe('workTime', () => {
  it('formats a day total as H:MM (criterion 4)', () => {
    expect(formatDuration(3 * HOUR + 30 * MINUTE)).toBe('3:30')
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(10 * HOUR + 5 * MINUTE + 59_000)).toBe('10:05')
  })

  it('formats a running counter as H:MM:SS (criterion 1)', () => {
    expect(formatClock(5_000)).toBe('0:00:05')
    expect(formatClock(HOUR + 2 * MINUTE + 3_000)).toBe('1:02:03')
  })

  it('gives the local day bounds of an instant', () => {
    expect(localDayBounds(at(14, 30))).toEqual([at(0), at(0, 0, 0, 31)])
  })

  it('sums completed periods: 2 h + 1 h 30 = 3 h 30 (criterion 4)', () => {
    const periods = [
      { id: 1, startedAt: at(8), endedAt: at(10) },
      { id: 2, startedAt: at(13), endedAt: at(14, 30) },
    ]
    expect(completedTotal(periods, localDayBounds(at(15)))).toBe(3 * HOUR + 30 * MINUTE)
  })

  it('ignores running periods and only counts the part inside the day', () => {
    const periods = [
      { id: 1, startedAt: at(22, 0, 0, 29), endedAt: at(1) }, // crosses midnight
      { id: 2, startedAt: at(9), endedAt: null }, // running
    ]
    expect(completedTotal(periods, localDayBounds(at(12)))).toBe(HOUR)
  })
})
