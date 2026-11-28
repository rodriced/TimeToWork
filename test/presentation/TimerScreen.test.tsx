// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TimerScreen } from '@/presentation/TimerScreen'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { createWorkTimerService } from '@/services/workTimerService'
import { at, createFakeClock, createInMemoryWorkPeriodRepository } from '../helpers/fakes'

function renderScreen(now: number, initial: Omit<WorkPeriod, 'id'>[] = []) {
  const clock = createFakeClock(now)
  const service = createWorkTimerService(createInMemoryWorkPeriodRepository(initial), clock)
  render(<TimerScreen timer={service} tickMs={10} />)
  return { clock }
}

const counter = () => screen.getByLabelText('Durée en cours')
const total = () => screen.getByLabelText("Total aujourd'hui")

describe('TimerScreen', () => {
  afterEach(() => cleanup())

  it('starts a period and runs the counter (criterion 1)', async () => {
    const { clock } = renderScreen(at(9))

    fireEvent.click(await screen.findByRole('button', { name: 'Démarrer' }))
    await screen.findByRole('button', { name: 'Arrêter' })
    expect(counter().textContent).toBe('0:00:00')

    clock.advance(5_000)
    await waitFor(() => expect(counter().textContent).toBe('0:00:05'))
  })

  it('stops the period and adds it to the day total (criterion 2)', async () => {
    renderScreen(at(10), [{ startedAt: at(9), endedAt: null }])

    fireEvent.click(await screen.findByRole('button', { name: 'Arrêter' }))

    await screen.findByRole('button', { name: 'Démarrer' })
    await waitFor(() => expect(total().textContent).toBe('1:00'))
  })

  it('shows a period still running when the app is reopened (criterion 3)', async () => {
    renderScreen(at(10, 15), [{ startedAt: at(9), endedAt: null }])

    await screen.findByRole('button', { name: 'Arrêter' })
    await waitFor(() => expect(counter().textContent).toBe('1:15:00'))
  })

  it('shows 3:30 for two periods of 2 h and 1 h 30 (criterion 4)', async () => {
    renderScreen(at(16), [
      { startedAt: at(8), endedAt: at(10) },
      { startedAt: at(13), endedAt: at(14, 30) },
    ])

    await waitFor(() => expect(total().textContent).toBe('3:30'))
  })

  it('does not offer Démarrer while a period is running (criterion 5)', async () => {
    renderScreen(at(10), [{ startedAt: at(9), endedAt: null }])

    await screen.findByRole('button', { name: 'Arrêter' })
    expect(screen.queryByRole('button', { name: 'Démarrer' })).toBeNull()
  })
})
