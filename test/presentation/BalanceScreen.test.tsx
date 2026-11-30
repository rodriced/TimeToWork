// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { BalanceScreen } from '@/presentation/BalanceScreen'
import { at, HOUR } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

const work = (day: number, hours: number) => ({
  startedAt: at(9, 0, 0, day),
  endedAt: at(9, 0, 0, day) + hours * HOUR,
})

describe('BalanceScreen', () => {
  afterEach(() => cleanup())

  it('shows each month with its own days of a week spanning two months (criterion 1)', async () => {
    // Mon 30 Nov 8 h, Tue 1 Dec 6 h, Wed 2 Dec 7 h; today Thu 3 Dec.
    const { services } = createTestServices(at(12, 0, 0, 33), {
      periods: [work(30, 8), work(31, 6), work(32, 7)],
    })
    render(<BalanceScreen balance={services.balance} />)
    const month = () => screen.getByLabelText('Solde du mois')

    await waitFor(() => expect(month().textContent).toBe('−1:00'))
    fireEvent.click(screen.getByRole('button', { name: 'Mois précédent' }))
    await waitFor(() => expect(month().textContent).toBe('+1:00'))
  })

  it('shows the overtime counter since the first recorded day (criterion 2)', async () => {
    const week1 = [work(30, 8), work(31, 7), work(32, 7), work(33, 7), work(34, 7)]
    const week2 = [work(37, 6.5), work(38, 7), work(39, 7), work(40, 7), work(41, 7)]
    const { services } = createTestServices(at(12, 0, 0, 42), { periods: [...week1, ...week2] })
    render(<BalanceScreen balance={services.balance} />)

    await waitFor(() =>
      expect(screen.getByLabelText("Compteur d'heures sup").textContent).toBe('+0:30'),
    )
    expect(screen.getByText('Semaine du 7 décembre')).toBeTruthy()
  })

  it('puts the counter first, then the month and one bar per week (lot 9, criterion 8)', async () => {
    // Mon 30 Nov 8 h (+1), Tue 1 Dec 6 h (−1); week of 7 Dec: Mon 5 h (−2); today Tue 8 Dec.
    const { services } = createTestServices(at(12, 0, 0, 38), {
      periods: [work(30, 8), work(31, 6), work(32, 7), work(33, 7), work(34, 7), work(37, 5)],
    })
    render(<BalanceScreen balance={services.balance} />)

    const counter = await screen.findByLabelText("Compteur d'heures sup")
    await waitFor(() => expect(counter.textContent).toBe('−2:00'))
    const month = screen.getByLabelText('Solde du mois')
    expect(counter.compareDocumentPosition(month) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    const weeks = within(screen.getByRole('list', { name: 'Semaines du mois' })).getAllByRole(
      'listitem',
    )
    expect(weeks).toHaveLength(2)
    expect(within(weeks[0]!).getByTestId('week-bar').className).toContain('bg-destructive')
    expect(within(weeks[0]!).getByText('−1:00')).toBeTruthy()
    expect(within(weeks[1]!).getByTestId('week-bar').className).toContain('bg-destructive')
    expect(within(weeks[1]!).getByText('−2:00')).toBeTruthy()
  })

  it('draws a surplus week as a positive bar (lot 9, criterion 8)', async () => {
    // Mon 30 Nov → Fri 4 Dec: 8 h then 7 h; today Mon 7 Dec.
    const { services } = createTestServices(at(12, 0, 0, 37), {
      periods: [work(30, 8), work(31, 8), work(32, 7), work(33, 7), work(34, 7)],
    })
    render(<BalanceScreen balance={services.balance} />)

    const weeks = await waitFor(() =>
      within(screen.getByRole('list', { name: 'Semaines du mois' })).getAllByRole('listitem'),
    )
    expect(weeks).toHaveLength(1)
    expect(within(weeks[0]!).getByTestId('week-bar').className).toContain('bg-success')
    expect(within(weeks[0]!).getByText('+1:00')).toBeTruthy()
  })
})
