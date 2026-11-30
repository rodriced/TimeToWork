// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { CalendarScreen } from '@/presentation/CalendarScreen'
import { SettingsScreen } from '@/presentation/SettingsScreen'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

async function openMonth(steps: number) {
  const button = await screen.findByRole('button', {
    name: steps > 0 ? 'Mois suivant' : 'Mois précédent',
  })
  for (let i = 0; i < Math.abs(steps); i++) fireEvent.click(button)
}

const holidayIn = async (day: string, name: string) =>
  within(await screen.findByRole('button', { name: day })).findByLabelText(`Férié : ${name}`)

describe('CalendarScreen · holidays', () => {
  afterEach(() => cleanup())

  it('marks 1 May, 8 May and Ascension in May (criterion 1)', async () => {
    const { services } = createTestServices(at(10)) // November 2026, metropolitan France
    render(<CalendarScreen halfDays={services.halfDays} />)
    await openMonth(-6) // May 2026

    expect((await holidayIn('1 mai', '1er mai')).className).toContain('bg-day-holiday')
    await holidayIn('8 mai', '8 mai')
    await holidayIn('14 mai', 'Ascension')
  })

  it('also marks Good Friday and 26 December in Alsace-Moselle (criterion 2)', async () => {
    const { services } = createTestServices(at(10), {
      settings: { ...DEFAULT_SETTINGS, holidayZone: 'alsace-moselle' },
    })
    render(<CalendarScreen halfDays={services.halfDays} />)

    await openMonth(1) // December
    await holidayIn('26 décembre', '2ème jour de Noël')
    await openMonth(-8) // April
    await holidayIn('3 avril', 'Vendredi saint')
  })

  it('lets me choose the Alsace-Moselle zone in the settings', async () => {
    const { services, settingsRepo } = createTestServices(at(10))
    render(<SettingsScreen settings={services.settings} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Alsace-Moselle' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await screen.findByText('Réglages enregistrés')
    expect((await settingsRepo.get())?.holidayZone).toBe('alsace-moselle')
  })

  it('keeps the half-days of a holiday visible (review)', async () => {
    const { services } = createTestServices(at(10), {
      halfDays: [{ day: '2026-12-25', half: 'am', type: 'leave' }],
    })
    render(<CalendarScreen halfDays={services.halfDays} />)
    await openMonth(1) // December

    await holidayIn('25 décembre', 'Jour de Noël')
    expect(screen.getByLabelText('25 décembre, matin : Congés').className).toContain('bg-day-leave')
    expect(screen.getByLabelText('25 décembre, après-midi : non renseigné')).toBeTruthy()
  })
})
