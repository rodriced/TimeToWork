import { describe, expect, it } from 'vitest'
import { createWorkTimerService } from '@/services/workTimerService'
import type { WorkPeriod } from '@/services/models/workPeriod'
import {
  at,
  createFakeClock,
  createInMemoryWorkPeriodRepository,
  HOUR,
  MINUTE,
} from '../helpers/fakes'

function setup(now: number, initial: Omit<WorkPeriod, 'id'>[] = []) {
  const clock = createFakeClock(now)
  const repo = createInMemoryWorkPeriodRepository(initial)
  const service = createWorkTimerService(repo, clock)
  return { clock, repo, service }
}

describe('WorkTimerService', () => {
  it('starts a period at the current time when none is running (criterion 1)', async () => {
    const { service, repo } = setup(at(9))

    const period = await service.start()

    expect(period).toMatchObject({ startedAt: at(9), endedAt: null })
    expect(repo.all()).toHaveLength(1)
    expect((await service.getToday()).running?.startedAt).toBe(at(9))
  })

  it('stops the running period and adds its duration to the day total (criterion 2)', async () => {
    const { service, clock } = setup(at(9))
    await service.start()
    clock.advance(2 * HOUR)

    await service.stop()
    const today = await service.getToday()

    expect(today.running).toBeNull()
    expect(today.completedMs).toBe(2 * HOUR)
  })

  it('finds a running period again with the right elapsed time (criterion 3)', async () => {
    const { service } = setup(at(10, 15), [{ startedAt: at(9), endedAt: null }])

    const today = await service.getToday()

    expect(today.running?.startedAt).toBe(at(9))
    expect(service.now() - today.running!.startedAt).toBe(HOUR + 15 * MINUTE)
  })

  it('totals 3 h 30 for two periods of 2 h and 1 h 30 (criterion 4)', async () => {
    const { service } = setup(at(16), [
      { startedAt: at(8), endedAt: at(10) },
      { startedAt: at(13), endedAt: at(14, 30) },
    ])

    expect((await service.getToday()).completedMs).toBe(3 * HOUR + 30 * MINUTE)
  })

  it('does not create a second period when one is running (criterion 5)', async () => {
    const { service, repo, clock } = setup(at(9))
    const first = await service.start()
    clock.advance(MINUTE)

    const second = await service.start()

    expect(second.id).toBe(first.id)
    expect(repo.all()).toHaveLength(1)
  })

  it('does nothing when stopping without a running period', async () => {
    const { service, repo } = setup(at(9))

    expect(await service.stop()).toBeUndefined()
    expect(repo.all()).toHaveLength(0)
  })
})
