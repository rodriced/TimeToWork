import { describe, expect, it } from 'vitest'
import { dayProgress } from '@/services/dayProgress'
import { at, HOUR, MINUTE } from '../helpers/fakes'

const DAY = 7 * HOUR
const HALF = DAY / 2

describe('dayProgress', () => {
  it('gives 1:30 left for 5:30 worked on a 7:00 goal (lot 9, criterion 1)', () => {
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: 0,
      completedMs: 5 * HOUR + 30 * MINUTE,
      runningSince: null,
      now: at(16),
    })
    expect(progress.goalMs).toBe(DAY)
    expect(progress.remainingMs).toBe(90 * MINUTE)
    expect(progress.reached).toBe(false)
    expect(progress.workedRatio).toBeCloseTo(5.5 / 7)
    expect(progress.percent).toBe(79)
    expect(progress.estimatedEndAt).toBeNull()
  })

  it('adds the running period and estimates the end (lot 9, criterion 2)', () => {
    // 3:15 done this morning, running since 13:05, now 15:20: 5:30 worked.
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: 0,
      completedMs: 3 * HOUR + 15 * MINUTE,
      runningSince: at(13, 5),
      now: at(15, 20),
    })
    expect(progress.workedMs).toBe(5 * HOUR + 30 * MINUTE)
    expect(progress.remainingMs).toBe(90 * MINUTE)
    expect(progress.estimatedEndAt).toBe(at(16, 50))
  })

  it('only counts the part of a running period inside today', () => {
    // Started yesterday at 23:00, now 01:00: 1 h today.
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: 0,
      completedMs: 0,
      runningSince: at(23, 0, 0, 29),
      now: at(1),
    })
    expect(progress.workedMs).toBe(HOUR)
  })

  it('says the goal is reached with +0:30 for 7:30 worked (lot 9, criterion 3)', () => {
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: 0,
      completedMs: 7 * HOUR + 30 * MINUTE,
      runningSince: null,
      now: at(17),
    })
    expect(progress.reached).toBe(true)
    expect(progress.remainingMs).toBe(0)
    expect(progress.overMs).toBe(30 * MINUTE)
    expect(progress.workedRatio).toBe(1)
  })

  it('lowers the work goal to 3:30 on a half-day of RTT (lot 9, criterion 4)', () => {
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: HALF,
      completedMs: HOUR,
      runningSince: null,
      now: at(15),
    })
    expect(progress.goalMs).toBe(HALF)
    expect(progress.remainingMs).toBe(HALF - HOUR)
    expect(progress.creditRatio).toBe(0.5)
    expect(progress.workedRatio).toBeCloseTo(1 / 7)
  })

  it('announces the same filling as the ring: credit plus work (review)', () => {
    // RTT in the morning, 1:30 worked: (3:30 + 1:30) / 7:00 = 71 %.
    const progress = dayProgress({
      dueMs: DAY,
      creditMs: HALF,
      completedMs: 90 * MINUTE,
      runningSince: null,
      now: at(15),
    })
    expect(progress.percent).toBe(71)
  })

  it('owes nothing on a day off', () => {
    const progress = dayProgress({
      dueMs: 0,
      creditMs: 0,
      completedMs: HOUR,
      runningSince: null,
      now: at(15),
    })
    expect(progress.goalMs).toBe(0)
    expect(progress.remainingMs).toBe(0)
    expect(progress.reached).toBe(false)
    expect(progress.percent).toBe(0)
  })
})
