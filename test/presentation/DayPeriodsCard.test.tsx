// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { DayPeriodsCard } from '@/presentation/DayPeriodsCard'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

const dayTotal = () => screen.getByLabelText('Total de la journée')

function renderCard(periods: { startedAt: number; endedAt: number | null }[] = []) {
  const { services } = createTestServices(at(12, 0, 0, 31), { periods })
  render(<DayPeriodsCard periods={services.periods} day="2026-11-30" />)
}

async function fillDialog(start: string, end: string) {
  const dialog = await screen.findByRole('dialog')
  fireEvent.change(within(dialog).getByLabelText('Début'), { target: { value: start } })
  fireEvent.change(within(dialog).getByLabelText('Fin'), { target: { value: end } })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }))
}

describe('DayPeriodsCard', () => {
  afterEach(() => cleanup())

  it('fixes a forgotten stop and updates the day total (criterion 1)', async () => {
    renderCard([{ startedAt: at(9), endedAt: null }])

    fireEvent.click(await screen.findByRole('button', { name: 'Modifier 09:00 – en cours' }))
    await fillDialog('09:00', '17:00')

    await waitFor(() => expect(dayTotal().textContent).toBe('8:00'))
    expect(screen.getByText('09:00 – 17:00')).toBeTruthy()
  })

  it('adds a period from 9:00 to 12:30 and shows 3:30 (criterion 2)', async () => {
    renderCard()

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une période' }))
    await fillDialog('09:00', '12:30')

    await waitFor(() => expect(dayTotal().textContent).toBe('3:30'))
  })

  it('removes a period and updates the total (criterion 3)', async () => {
    renderCard([
      { startedAt: at(8), endedAt: at(10) },
      { startedAt: at(13), endedAt: at(14) },
    ])

    fireEvent.click(await screen.findByRole('button', { name: 'Supprimer 08:00 – 10:00' }))

    await waitFor(() => expect(screen.queryByText('08:00 – 10:00')).toBeNull())
    expect(dayTotal().textContent).toBe('1:00')
  })

  it('refuses an end before the start with a message (criterion 4)', async () => {
    renderCard()

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une période' }))
    await fillDialog('12:00', '09:00')

    const dialog = await screen.findByRole('dialog')
    expect((await within(dialog).findByRole('alert')).textContent).toMatch(/après le début/)
  })

  it('refuses an overlapping period with a message (criterion 4)', async () => {
    renderCard([{ startedAt: at(9), endedAt: at(12) }])

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter une période' }))
    await fillDialog('11:00', '13:00')

    const dialog = await screen.findByRole('dialog')
    expect((await within(dialog).findByRole('alert')).textContent).toMatch(/chevauche/)
  })
})
