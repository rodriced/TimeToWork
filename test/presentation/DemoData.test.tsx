// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppShell } from '@/presentation/AppShell'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

const LOAD = 'Charger les données de démo'

describe('demo data loader', () => {
  afterEach(() => cleanup())

  it('is hidden outside demo builds', async () => {
    const { services } = createTestServices(at(10))
    render(<AppShell services={services} />)

    fireEvent.click(screen.getByRole('button', { name: 'Réglages' }))
    await screen.findByLabelText('Objectif hebdomadaire (heures)')
    expect(screen.queryByRole('button', { name: LOAD })).toBeNull()
  })

  it('replaces the data after confirmation, then opens the home screen', async () => {
    const { services, appDataStore } = createTestServices(at(10))
    render(<AppShell services={services} demo />)

    fireEvent.click(screen.getByRole('button', { name: 'Réglages' }))
    fireEvent.click(await screen.findByRole('button', { name: LOAD }))
    expect(await screen.findByText('Remplacer vos données ?')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer' }))

    await waitFor(() => expect(appDataStore.data?.periods.length).toBeGreaterThan(0))
    await waitFor(() =>
      expect(screen.queryByLabelText('Objectif hebdomadaire (heures)')).toBeNull(),
    )
    expect(screen.getByLabelText('Solde de la semaine')).toBeDefined()
  })

  it('keeps the data when cancelled', async () => {
    const { services, appDataStore } = createTestServices(at(10))
    render(<AppShell services={services} demo />)

    fireEvent.click(screen.getByRole('button', { name: 'Réglages' }))
    fireEvent.click(await screen.findByRole('button', { name: LOAD }))
    fireEvent.click(await screen.findByRole('button', { name: 'Annuler' }))

    await waitFor(() => expect(screen.queryByText('Remplacer vos données ?')).toBeNull())
    expect(appDataStore.data).toBeUndefined()
  })
})
