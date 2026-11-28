import { describe, expect, it } from 'vitest'
import { addDays, dayKeyBounds, startOfWeek, toDayKey, weekdayOf } from '@/services/calendar'
import { at } from '../helpers/fakes'

describe('calendar', () => {
  it('converts an instant to a local day key', () => {
    expect(toDayKey(at(23, 59))).toBe('2026-11-30')
    expect(toDayKey(at(0, 0, 0, 1))).toBe('2026-11-01')
  })

  it('gives the local bounds of a day key', () => {
    expect(dayKeyBounds('2026-11-30')).toEqual([at(0), at(0, 0, 0, 31)])
  })

  it('adds days across months', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30')
  })

  it('gives the weekday and the Monday starting the week', () => {
    expect(weekdayOf('2026-11-30')).toBe(1) // Monday
    expect(weekdayOf('2026-12-06')).toBe(0) // Sunday
    expect(startOfWeek('2026-12-06')).toBe('2026-11-30')
    expect(startOfWeek('2026-11-30')).toBe('2026-11-30')
  })
})
