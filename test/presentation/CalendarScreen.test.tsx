// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CalendarScreen } from '@/presentation/CalendarScreen'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

describe('CalendarScreen', () => {
  afterEach(() => cleanup())

  it('shows each recorded half-day with the colour of its type (criterion 1)', async () => {
    const { services } = createTestServices(at(10), {
      halfDays: [
        { day: '2026-11-30', half: 'am', type: 'rtt' },
        { day: '2026-11-30', half: 'pm', type: 'remote' },
      ],
    })
    render(<CalendarScreen halfDays={services.halfDays} />)

    const morning = await screen.findByLabelText('30 novembre, matin : RTT')
    const afternoon = screen.getByLabelText('30 novembre, après-midi : Télétravail')
    expect(morning.className).toContain('bg-day-rtt')
    expect(afternoon.className).toContain('bg-day-remote')
  })

  it('keeps a future half-day marked RTT after reopening (criterion 2)', async () => {
    const { services, halfDayRepo } = createTestServices(at(10))
    render(<CalendarScreen halfDays={services.halfDays} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Mois suivant' }))
    fireEvent.click(await screen.findByRole('button', { name: '18 décembre' }))
    const sheet = await screen.findByRole('dialog')
    const afternoon = within(sheet).getByRole('group', { name: 'Après-midi' })
    fireEvent.click(within(afternoon).getByRole('button', { name: 'RTT' }))

    await waitFor(async () =>
      expect(await halfDayRepo.getBetween('2026-12-18', '2026-12-19')).toEqual([
        { day: '2026-12-18', half: 'pm', type: 'rtt' },
      ]),
    )

    cleanup()
    render(<CalendarScreen halfDays={services.halfDays} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Mois suivant' }))
    expect((await screen.findByLabelText('18 décembre, après-midi : RTT')).className).toContain(
      'bg-day-rtt',
    )
  })
})
