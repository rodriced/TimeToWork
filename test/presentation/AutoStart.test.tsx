// @vitest-environment happy-dom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppShell } from '@/presentation/AppShell'
import { AutomationHelp } from '@/presentation/AutomationHelp'
import { DEFAULT_SETTINGS } from '@/services/models/settings'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

const OFFICE = { latitude: 48.850699, longitude: 2.308628, radiusM: 100, label: 'Bureau' }
const AT_OFFICE = { latitude: 48.8507, longitude: 2.3087 }
const FAR_AWAY = { latitude: 48.8566, longitude: 2.3522 }

function renderAutoStart(options: Parameters<typeof createTestServices>[1]) {
  const result = createTestServices(at(8, 45), {
    workplace: OFFICE,
    position: AT_OFFICE,
    ...options,
  })
  render(<AppShell services={result.services} initialAction="start" />)
  return result
}

describe('Auto start (app opened with ?action=start)', () => {
  afterEach(() => cleanup())

  it('starts a period inside the workplace radius (criterion 1)', async () => {
    const { periodRepo } = renderAutoStart({})

    expect((await screen.findByRole('status')).textContent).toMatch(/démarrée automatiquement/)
    await screen.findByRole('button', { name: 'Arrêter' })
    expect(periodRepo.all()).toHaveLength(1)
  })

  it('changes nothing when a period is already running (criterion 2)', async () => {
    const { periodRepo } = renderAutoStart({ periods: [{ startedAt: at(8), endedAt: null }] })

    expect((await screen.findByRole('status')).textContent).toMatch(/déjà en cours/)
    expect(periodRepo.all()).toHaveLength(1)
  })

  it('says so and does not start outside the radius (criterion 3)', async () => {
    const { periodRepo } = renderAutoStart({ position: FAR_AWAY })

    expect((await screen.findByRole('alert')).textContent).toMatch(/hors du lieu de travail/)
    expect(periodRepo.all()).toEqual([])
    expect(await screen.findByRole('button', { name: 'Démarrer' })).toBeTruthy()
  })

  it('says so and does not start on a remote half-day (criterion 4)', async () => {
    const { periodRepo } = renderAutoStart({
      halfDays: [{ day: '2026-11-30', half: 'am', type: 'remote' }],
    })

    expect((await screen.findByRole('alert')).textContent).toMatch(/Télétravail/)
    expect(periodRepo.all()).toEqual([])
  })

  it('explains how to create the phone automation', () => {
    render(<AutomationHelp url="https://example.test/?action=start" />)
    expect(screen.getByText('https://example.test/?action=start')).toBeTruthy()
    expect(screen.getByText(/Raccourcis/)).toBeTruthy()
    expect(screen.getByText(/Afficher une notification/)).toBeTruthy()
    expect(screen.getByText(/MacroDroid/)).toBeTruthy()
  })
})

describe('Auto start when the app is opened (setting on, for iOS)', () => {
  afterEach(() => cleanup())
  const ON = { ...DEFAULT_SETTINGS, autoStartOnOpen: true }

  function renderOnOpen(options: Parameters<typeof createTestServices>[1]) {
    const result = createTestServices(at(8, 45), {
      workplace: OFFICE,
      position: AT_OFFICE,
      ...options,
    })
    render(<AppShell services={result.services} />)
    return result
  }

  it('starts a period when the app is launched at work', async () => {
    const { periodRepo } = renderOnOpen({ settings: ON })

    expect((await screen.findByRole('status')).textContent).toMatch(/démarrée automatiquement/)
    expect(periodRepo.all()).toHaveLength(1)
  })

  it('does nothing when the setting is off', async () => {
    const { periodRepo } = renderOnOpen({})

    await screen.findByRole('button', { name: 'Démarrer' })
    expect(periodRepo.all()).toEqual([])
    expect(screen.queryByText(/démarrée automatiquement/)).toBeNull()
  })

  it('stays silent when it does not start', async () => {
    renderOnOpen({ settings: ON, position: FAR_AWAY })

    await screen.findByRole('button', { name: 'Démarrer' })
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('checks again when the app comes back to the foreground', async () => {
    const { periodRepo, location } = renderOnOpen({ settings: ON, position: FAR_AWAY })
    await screen.findByRole('button', { name: 'Démarrer' })

    location.current = AT_OFFICE
    await act(async () => document.dispatchEvent(new Event('visibilitychange')))

    await waitFor(() => expect(periodRepo.all()).toHaveLength(1))
    await screen.findByRole('button', { name: 'Arrêter' })
  })
})
