// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CalendarScreen } from '@/presentation/CalendarScreen'
import { toDayKey } from '@/services/calendar'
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

  it('opens a bottom sheet with both half-days and the periods of the day (lot 9, criterion 7)', async () => {
    const { services } = createTestServices(at(10), {
      periods: [{ startedAt: at(9, 0, 0, 27), endedAt: at(17, 0, 0, 27) }],
      halfDays: [{ day: '2026-11-27', half: 'am', type: 'remote' }],
    })
    render(<CalendarScreen halfDays={services.halfDays} periods={services.periods} />)

    fireEvent.click(await screen.findByRole('button', { name: '27 novembre' }))
    const sheet = await screen.findByRole('dialog')

    const morning = within(sheet).getByRole('group', { name: 'Matin' })
    expect(
      within(morning).getByRole('button', { name: 'Télétravail' }).getAttribute('aria-pressed'),
    ).toBe('true')
    expect(within(sheet).getByRole('group', { name: 'Après-midi' })).toBeTruthy()
    expect(await within(sheet).findByText('09:00 – 17:00')).toBeTruthy()
    expect(within(sheet).getByLabelText('Total de la journée').textContent).toBe('8:00')
  })

  it('moves the highlight of today at midnight (third review)', async () => {
    const { services, clock } = createTestServices(at(23, 59, 58))
    render(
      <CalendarScreen
        halfDays={services.halfDays}
        getToday={() => toDayKey(clock.now())}
        tickMs={10}
      />,
    )
    const current = () =>
      document.querySelector('[aria-current="date"]')?.getAttribute('aria-label')
    await waitFor(() => expect(current()).toBe('30 novembre'))

    clock.advance(4_000)

    await waitFor(() => expect(current()).toBe('1 décembre'))
  })
})
