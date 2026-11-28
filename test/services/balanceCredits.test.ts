import { describe, expect, it } from 'vitest'
import { balanceBetween, creditMs, dayBalance } from '@/services/balance'
import type { HalfDayEntry } from '@/services/models/halfDay'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import { at, HOUR, MINUTE } from '../helpers/fakes'

const MONDAY = '2026-11-30'
const settings = DEFAULT_SETTINGS // 35 h on 5 days

describe('balance · half-day credits', () => {
  it('gives a zero balance for a half-day of RTT and 3 h 30 worked (criterion 3)', () => {
    const periods = [{ id: 1, startedAt: at(13, 30), endedAt: at(17) }]
    const halfDays: HalfDayEntry[] = [{ day: MONDAY, half: 'am', type: 'rtt' }]

    expect(dayBalance(MONDAY, periods, settings, { halfDays })).toBe(0)
  })

  it('counts a full day of leave as 7 h in the week (criterion 4)', () => {
    const halfDays: HalfDayEntry[] = [
      { day: MONDAY, half: 'am', type: 'leave' },
      { day: MONDAY, half: 'pm', type: 'leave' },
    ]
    expect(creditMs(MONDAY, settings, { halfDays })).toBe(7 * HOUR)
    // Monday on leave, nothing worked the rest of the week: −28 h instead of −35 h.
    expect(balanceBetween(MONDAY, '2026-12-07', [], settings, { halfDays })).toBe(-28 * HOUR)
  })

  it('credits every absence type, but not on-site or remote work', () => {
    const credit = (type: HalfDayEntry['type']) =>
      creditMs(MONDAY, settings, { halfDays: [{ day: MONDAY, half: 'am', type }] })

    for (const type of ['leave', 'rtt', 'sick', 'other'] as const) {
      expect(credit(type)).toBe(3 * HOUR + 30 * MINUTE)
    }
    expect(credit('onsite')).toBe(0)
    expect(credit('remote')).toBe(0)
  })

  it('credits nothing on a day that is not worked', () => {
    const saturday = '2026-12-05'
    expect(
      creditMs(saturday, settings, { halfDays: [{ day: saturday, half: 'am', type: 'leave' }] }),
    ).toBe(0)
  })

  it('counts a weekday public holiday as 7 h (lot 5, criterion 3)', () => {
    const christmas = '2026-12-25' // Friday
    expect(creditMs(christmas, settings, { holidays: [christmas] })).toBe(7 * HOUR)
    expect(dayBalance(christmas, [], settings, { holidays: [christmas] })).toBe(0)
  })

  it('does not count a holiday on a non-worked day, nor twice with an absence', () => {
    const saturday = '2026-12-26'
    expect(creditMs(saturday, settings, { holidays: [saturday] })).toBe(0)
    const christmas = '2026-12-25'
    const halfDays: HalfDayEntry[] = [{ day: christmas, half: 'am', type: 'leave' }]
    expect(creditMs(christmas, settings, { holidays: [christmas], halfDays })).toBe(7 * HOUR)
  })
})
