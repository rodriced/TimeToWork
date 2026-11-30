// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { SettingsScreen } from '@/presentation/SettingsScreen'
import { at, HOUR } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

describe('SettingsScreen', () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('shows 7:00 per day and 3:30 per half-day for 35 h on 5 days (criterion 1)', async () => {
    const { services } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} />)

    await waitFor(() => expect(screen.getByLabelText('Objectif jour').textContent).toBe('7:00'))
    expect(screen.getByLabelText('Objectif demi-journée').textContent).toBe('3:30')
  })

  it('saves the goal and the worked days (criterion 4)', async () => {
    const { services, settingsRepo } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} />)

    const goal = await screen.findByLabelText('Objectif hebdomadaire (heures)')
    fireEvent.change(goal, { target: { value: '39' } })
    fireEvent.click(screen.getByRole('button', { name: 'Vendredi' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await screen.findByText('Réglages enregistrés')
    expect(await settingsRepo.get()).toEqual({
      weeklyGoalMs: 39 * HOUR,
      workDays: [1, 2, 3, 4],
      holidayZone: 'metropole',
      autoStartOnOpen: false,
    })
    expect(screen.getByLabelText('Objectif jour').textContent).toBe('9:45')
  })

  it('shows the saved settings when reopened (criterion 4)', async () => {
    const { services } = createTestServices(at(9), {
      settings: {
        weeklyGoalMs: 39 * HOUR,
        workDays: [1, 2, 3, 4],
        holidayZone: 'metropole',
        autoStartOnOpen: false,
      },
    })
    render(<SettingsScreen settings={services.settings} />)

    const goal = await screen.findByLabelText<HTMLInputElement>('Objectif hebdomadaire (heures)')
    await waitFor(() => expect(goal.value).toBe('39'))
    expect(screen.getByRole('button', { name: 'Vendredi' }).getAttribute('aria-pressed')).toBe(
      'false',
    )
  })

  it('refuses an invalid goal with a message', async () => {
    const { services } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} />)

    fireEvent.change(await screen.findByLabelText('Objectif hebdomadaire (heures)'), {
      target: { value: '0' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/objectif/i)
  })

  it('saves the open check as soon as it is switched on', async () => {
    const { services, settingsRepo } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} workplace={services.workplace} />)

    const toggle = await screen.findByRole('switch', { name: /Vérifier la position/ })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(toggle)

    await waitFor(async () => expect((await settingsRepo.get())?.autoStartOnOpen).toBe(true))
    expect(toggle.getAttribute('aria-checked')).toBe('true')
  })

  it('groups the settings in sections, with round day buttons and a segmented theme (lot 9, criterion 9)', async () => {
    const { services } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} workplace={services.workplace} />)

    await screen.findByLabelText('Objectif hebdomadaire (heures)')
    for (const name of [
      'Temps de travail',
      'Lieu de travail',
      'Démarrage automatique',
      'Jours fériés',
      'Apparence',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy()
    }
    expect(screen.getByRole('button', { name: 'Lundi' }).className).toContain('rounded-full')

    const theme = screen.getByRole('group', { name: 'Thème' })
    const options = within(theme).getAllByRole('button')
    expect(options.map((o) => o.textContent)).toEqual(['Clair', 'Sombre', 'Système'])
    fireEvent.click(within(theme).getByRole('button', { name: 'Sombre' }))
    expect(within(theme).getByRole('button', { name: 'Sombre' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('saves the holiday zone as soon as it is chosen (review)', async () => {
    const { services, settingsRepo } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Alsace-Moselle' }))

    await waitFor(async () =>
      expect((await settingsRepo.get())?.holidayZone).toBe('alsace-moselle'),
    )
    expect(
      screen.getByRole('button', { name: 'Alsace-Moselle' }).getAttribute('aria-pressed'),
    ).toBe('true')
  })

  it('says so and keeps the previous zone when saving it fails (review)', async () => {
    const { services } = createTestServices(at(9))
    const failing = { ...services.settings, save: () => Promise.reject(new Error('disk full')) }
    render(<SettingsScreen settings={failing} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Alsace-Moselle' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/zone/i)
    expect(
      screen.getByRole('button', { name: 'France métropolitaine' }).getAttribute('aria-pressed'),
    ).toBe('true')
  })

  it('keeps 44 px touch targets on day and segmented buttons (second review)', async () => {
    const { services } = createTestServices(at(9))
    render(<SettingsScreen settings={services.settings} />)

    const buttons = [
      await screen.findByRole('button', { name: 'Lundi' }),
      screen.getByRole('button', { name: 'Alsace-Moselle' }),
      ...within(screen.getByRole('group', { name: 'Thème' })).getAllByRole('button'),
    ]
    for (const button of buttons) {
      expect(button.className).toMatch(/\bh-11\b/)
      expect(button.className).not.toMatch(/\bh-10\b|aspect-square/)
    }
  })
})
