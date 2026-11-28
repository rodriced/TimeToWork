// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { TodayScreen } from '@/presentation/TodayScreen'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

describe('TodayScreen', () => {
  afterEach(() => cleanup())

  it('recomputes the week balance after fixing a forgotten stop (criterion 1)', async () => {
    // Tuesday 12:00; Monday was started at 9:00 and never stopped.
    const { services } = createTestServices(at(12, 0, 0, 31), {
      periods: [{ startedAt: at(9), endedAt: null }],
    })
    render(<TodayScreen services={services} />)
    const balance = () => screen.getByLabelText('Solde de la semaine')
    await waitFor(() => expect(balance().textContent).toBe('−7:00'))

    fireEvent.click(screen.getByRole('button', { name: 'Jour précédent' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Modifier 09:00 – en cours' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Fin'), { target: { value: '17:00' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(balance().textContent).toBe('+1:00'))
  })
})
