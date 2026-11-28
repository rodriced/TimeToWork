// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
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
})
