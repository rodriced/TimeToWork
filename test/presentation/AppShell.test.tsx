// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppShell } from '@/presentation/AppShell'
import { at, HOUR } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

/** Mon 30 Nov → Fri 4 Dec 2026: 36 h. */
const week36 = [8, 7, 7, 7, 7].map((hours, i) => ({
  startedAt: at(9, 0, 0, 30 + i),
  endedAt: at(9, 0, 0, 30 + i) + hours * HOUR,
}))

const weekBalance = () => screen.getByLabelText('Solde de la semaine')

describe('AppShell', () => {
  afterEach(() => cleanup())

  it('shows the week balance on the home screen: +1:00 for 36 h (criterion 2)', async () => {
    const { services } = createTestServices(at(10, 0, 0, 35), { periods: week36 })
    render(<AppShell services={services} />)

    await waitFor(() => expect(weekBalance().textContent).toBe('+1:00'))
  })

  it('recomputes the balance with 7:48 per day after changing the goal to 39 h (criterion 3)', async () => {
    const { services } = createTestServices(at(10, 0, 0, 35), { periods: week36 })
    render(<AppShell services={services} />)
    await waitFor(() => expect(weekBalance().textContent).toBe('+1:00'))

    fireEvent.click(screen.getByRole('button', { name: 'Réglages' }))
    fireEvent.change(await screen.findByLabelText('Objectif hebdomadaire (heures)'), {
      target: { value: '39' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await screen.findByText('Réglages enregistrés')
    fireEvent.click(screen.getByRole('button', { name: "Aujourd'hui" }))

    await waitFor(() => expect(weekBalance().textContent).toBe('−3:00'))
    fireEvent.click(screen.getByRole('button', { name: 'Solde' }))
    await waitFor(() => expect(screen.getByLabelText('Objectif par jour').textContent).toBe('7:48'))
  })

  it('opens the balance tab from a home tile (lot 9, criterion 6)', async () => {
    const { services } = createTestServices(at(10, 0, 0, 35), { periods: week36 })
    render(<AppShell services={services} />)

    fireEvent.click(await screen.findByLabelText('Solde du mois'))

    expect(await screen.findByRole('heading', { level: 1, name: 'Solde' })).toBeTruthy()
  })
})
