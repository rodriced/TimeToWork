// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TodayScreen } from '@/presentation/TodayScreen'
import type { HalfDayEntry } from '@/services/models/halfDay'
import type { WorkPeriod } from '@/services/models/workPeriod'
import { at, HOUR, MINUTE } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

function renderScreen(
  now: number,
  periods: Omit<WorkPeriod, 'id'>[] = [],
  halfDays: HalfDayEntry[] = [],
  onOpenBalance?: () => void,
) {
  const test = createTestServices(now, { periods, halfDays })
  render(<TodayScreen services={test.services} tickMs={10} onOpenBalance={onOpenBalance} />)
  return test
}

const text = (label: string) => screen.getByLabelText(label).textContent

describe('TodayScreen · timer (lot 1)', () => {
  afterEach(() => cleanup())

  it('starts a period and runs the counter (criterion 1)', async () => {
    const { clock } = renderScreen(at(9))

    fireEvent.click(await screen.findByRole('button', { name: 'Démarrer' }))
    await screen.findByRole('button', { name: 'Arrêter' })
    expect(text('Durée en cours')).toBe('0:00:00')

    clock.advance(5_000)
    await waitFor(() => expect(text('Durée en cours')).toBe('0:00:05'))
  })

  it('stops the period and adds it to the day total (criterion 2)', async () => {
    renderScreen(at(10), [{ startedAt: at(9), endedAt: null }])

    fireEvent.click(await screen.findByRole('button', { name: 'Arrêter' }))

    await screen.findByRole('button', { name: 'Démarrer' })
    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('1:00'))
  })

  it('shows a period still running when the app is reopened (criterion 3)', async () => {
    renderScreen(at(10, 15), [{ startedAt: at(9), endedAt: null }])

    await screen.findByRole('button', { name: 'Arrêter' })
    await waitFor(() => expect(text('Durée en cours')).toBe('1:15:00'))
  })

  it('shows 3:30 for two periods of 2 h and 1 h 30 (criterion 4)', async () => {
    renderScreen(at(16), [
      { startedAt: at(8), endedAt: at(10) },
      { startedAt: at(13), endedAt: at(14, 30) },
    ])

    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('3:30'))
  })

  it('does not offer Démarrer while a period is running (criterion 5)', async () => {
    renderScreen(at(10), [{ startedAt: at(9), endedAt: null }])

    await screen.findByRole('button', { name: 'Arrêter' })
    expect(screen.queryByRole('button', { name: 'Démarrer' })).toBeNull()
  })
})

describe('TodayScreen · day progress (lot 9)', () => {
  afterEach(() => cleanup())

  it('shows 1:30 left and a progress ring for 5:30 worked on 7:00 (criterion 1)', async () => {
    // Monday 30 Nov at 16:00.
    renderScreen(at(16), [
      { startedAt: at(8), endedAt: at(12) },
      { startedAt: at(13), endedAt: at(14, 30) },
    ])

    await waitFor(() => expect(text('Temps restant')).toBe('1:30'))
    const ring = screen.getByRole('progressbar', { name: 'Progression du jour' })
    expect(ring.getAttribute('aria-valuenow')).toBe('79')
  })

  it('shows the estimated end and counts down while running (criterion 2)', async () => {
    const { clock } = renderScreen(at(15, 20), [
      { startedAt: at(8, 55), endedAt: at(12, 10) },
      { startedAt: at(13, 5), endedAt: null },
    ])

    await waitFor(() => expect(text('Temps restant')).toBe('1:30'))
    expect(text('Fin estimée')).toBe('16:50')

    clock.advance(MINUTE)
    await waitFor(() => expect(text('Temps restant')).toBe('1:29'))
  })

  it('says the goal is reached with +0:30 for 7:30 worked (criterion 3)', async () => {
    renderScreen(at(17, 5), [
      { startedAt: at(8, 30), endedAt: at(12, 15) },
      { startedAt: at(13), endedAt: at(16, 45) },
    ])

    expect(await screen.findByText('Objectif atteint')).toBeTruthy()
    expect(text("Au-delà de l'objectif")).toBe('+0:30')
    expect(screen.queryByLabelText('Temps restant')).toBeNull()
  })

  it('lowers the goal to 3:30 and shows the RTT credit (criterion 4)', async () => {
    renderScreen(
      at(15),
      [{ startedAt: at(13, 30), endedAt: null }],
      [{ day: '2026-11-30', half: 'am', type: 'rtt' }],
    )

    await waitFor(() => expect(text('Objectif du jour')).toBe('3:30'))
    expect(text("Crédit d'absence")).toBe('RTT 3:30')
    expect(text('Temps restant')).toBe('2:00')
  })

  it('shows the signed week, month and counter balances (criterion 5)', async () => {
    // Wednesday 2 Dec: Mon 30 Nov 9 h (+2:00), Tue 1 Dec 6 h (−1:00).
    renderScreen(at(10, 0, 0, 32), [
      { startedAt: at(8, 0, 0, 30), endedAt: at(8, 0, 0, 30) + 9 * HOUR },
      { startedAt: at(8, 0, 0, 31), endedAt: at(8, 0, 0, 31) + 6 * HOUR },
    ])

    await waitFor(() => expect(text('Solde de la semaine')).toBe('+1:00'))
    expect(screen.getByLabelText('Solde de la semaine').className).toContain('text-success')
    expect(text('Solde du mois')).toBe('−1:00')
    expect(screen.getByLabelText('Solde du mois').className).toContain('text-destructive')
    expect(text("Compteur d'heures sup")).toBe('+1:00')
  })

  it('opens the balance from each tile (criterion 6)', async () => {
    const opened: string[] = []
    renderScreen(at(16), [], [], () => opened.push('balance'))

    for (const label of ['Solde de la semaine', 'Solde du mois', "Compteur d'heures sup"]) {
      fireEvent.click(await screen.findByLabelText(label))
    }
    expect(opened).toHaveLength(3)
  })

  it('recomputes the week balance after fixing a forgotten stop (lot 3, criterion 1)', async () => {
    // Tuesday 12:00; Monday was started at 9:00 and never stopped.
    renderScreen(at(12, 0, 0, 31), [{ startedAt: at(9), endedAt: null }])
    await waitFor(() => expect(text('Solde de la semaine')).toBe('−7:00'))

    fireEvent.click(screen.getByRole('button', { name: 'Jour précédent' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier 09:00 – en cours' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Fin'), { target: { value: '17:00' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(text('Solde de la semaine')).toBe('+1:00'))
  })
})

describe('TodayScreen · review fixes (lot 9)', () => {
  afterEach(() => cleanup())

  it('reloads the new day after midnight', async () => {
    const { clock } = renderScreen(at(23, 59, 58), [
      { startedAt: at(8), endedAt: at(16) },
      { startedAt: at(23), endedAt: null },
    ])
    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('8:59'))

    clock.advance(4_000)

    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('0:00'))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/1 décembre/)
    expect(text('Objectif du jour')).toBe('7:00')
  })

  it('names both absences of a day of leave and RTT', async () => {
    renderScreen(
      at(10),
      [],
      [
        { day: '2026-11-30', half: 'pm', type: 'rtt' },
        { day: '2026-11-30', half: 'am', type: 'leave' },
      ],
    )

    await waitFor(() => expect(text("Crédit d'absence")).toBe('Congés 3:30 + RTT 3:30'))
    expect(screen.getByText("Journée d'absence")).toBeTruthy()
  })

  it('says public holiday on a holiday', async () => {
    // Friday 25 Dec 2026.
    renderScreen(at(10, 0, 0, 55))

    expect(await screen.findByText('Jour férié')).toBeTruthy()
  })

  it('announces the same filling as the ring', async () => {
    renderScreen(
      at(15),
      [{ startedAt: at(13), endedAt: at(14, 30) }],
      [{ day: '2026-11-30', half: 'am', type: 'rtt' }],
    )

    const ring = await screen.findByRole('progressbar', { name: 'Progression du jour' })
    expect(ring.getAttribute('aria-valuenow')).toBe('71')
  })
})

describe('TodayScreen · second review (lot 9)', () => {
  afterEach(() => cleanup())

  it('reloads the new day after midnight when nothing is running', async () => {
    const { clock } = renderScreen(at(23, 59, 58), [{ startedAt: at(8), endedAt: at(16) }])
    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('8:00'))

    clock.advance(4_000)

    await waitFor(() => expect(text("Travaillé aujourd'hui")).toBe('0:00'))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/1 décembre/)
  })

  it('does not announce ticking values, and describes the ring in words', async () => {
    renderScreen(at(15, 20), [
      { startedAt: at(8, 55), endedAt: at(12, 10) },
      { startedAt: at(13, 5), endedAt: null },
    ])

    const ring = await screen.findByRole('progressbar', { name: 'Progression du jour' })
    await waitFor(() => expect(ring.getAttribute('aria-valuetext')).toBe('1:30 restant'))
    expect(within(ring).queryByLabelText('Temps restant')).toBeNull()
    for (const label of ['Temps restant', 'Fin estimée', 'Durée en cours']) {
      expect(screen.getByLabelText(label).getAttribute('aria-live')).toBe('off')
    }
  })
})

describe('TodayScreen · third review (lot 9)', () => {
  afterEach(() => cleanup())

  it('says day off on a Saturday', async () => {
    renderScreen(at(10, 0, 0, 35)) // Saturday 5 Dec

    expect(await screen.findByText('Jour non travaillé')).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      'Jour non travaillé',
    )
  })

  it('shows one chip per half-day, or one for the whole day', async () => {
    renderScreen(
      at(10),
      [],
      [
        { day: '2026-11-30', half: 'am', type: 'rtt' },
        { day: '2026-11-30', half: 'pm', type: 'onsite' },
      ],
    )
    expect(await screen.findByText('Matin · RTT')).toBeTruthy()
    expect(screen.getByText('Après-midi · Sur place')).toBeTruthy()
    cleanup()

    renderScreen(
      at(10),
      [],
      [
        { day: '2026-11-30', half: 'am', type: 'remote' },
        { day: '2026-11-30', half: 'pm', type: 'remote' },
      ],
    )
    expect(await screen.findByText('Journée · Télétravail')).toBeTruthy()
  })

  it('keeps the recorded half-days next to the holiday chip', async () => {
    // Friday 25 Dec 2026, morning recorded as leave.
    renderScreen(at(10, 0, 0, 55), [], [{ day: '2026-12-25', half: 'am', type: 'leave' }])

    expect(await screen.findByText('Férié')).toBeTruthy()
    expect(screen.getByText('Matin · Congés')).toBeTruthy()
  })

  it('renders the week bars without block elements inside the tile button', async () => {
    renderScreen(at(10, 0, 0, 32), [
      { startedAt: at(8, 0, 0, 30), endedAt: at(8, 0, 0, 30) + 9 * HOUR },
      { startedAt: at(8, 0, 0, 31), endedAt: at(8, 0, 0, 31) + 6 * HOUR },
    ])

    const tile = (await screen.findByLabelText('Solde de la semaine')).closest('button')!
    await waitFor(() => expect(tile.querySelectorAll('.bg-success').length).toBe(1))
    expect(tile.querySelectorAll('div')).toHaveLength(0)
  })
})
