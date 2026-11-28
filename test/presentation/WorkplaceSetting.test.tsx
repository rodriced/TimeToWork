// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { WorkplaceSetting } from '@/presentation/WorkplaceSetting'
import { at } from '../helpers/fakes'
import { createTestServices } from '../helpers/services'

const saved = () => screen.getByLabelText('Lieu enregistré')

describe('WorkplaceSetting', () => {
  afterEach(() => cleanup())

  it('saves my current position (criterion 1)', async () => {
    const { services, workplaceRepo } = createTestServices(at(9), {
      position: { latitude: 45.764, longitude: 4.8357 },
    })
    render(<WorkplaceSetting workplace={services.workplace} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Utiliser ma position' }))

    await waitFor(async () =>
      expect(await workplaceRepo.get()).toMatchObject({ latitude: 45.764, longitude: 4.8357 }),
    )
    expect(saved().textContent).toContain('45.76400, 4.83570')
  })

  it('converts an address and saves it (criterion 2)', async () => {
    const { services, workplaceRepo } = createTestServices(at(9))
    render(<WorkplaceSetting workplace={services.workplace} />)

    fireEvent.change(await screen.findByLabelText('Adresse'), {
      target: { value: '20 av de Ségur, Paris' },
    })
    fireEvent.click(screen.getByRole('button', { name: "Valider l'adresse" }))

    await waitFor(() => expect(saved().textContent).toContain('20 Avenue de Ségur 75007 Paris'))
    expect((await workplaceRepo.get())?.latitude).toBe(48.850699)
  })

  it('refuses a zero radius with a message (criterion 3)', async () => {
    const { services, workplaceRepo } = createTestServices(at(9))
    render(<WorkplaceSetting workplace={services.workplace} />)

    fireEvent.change(await screen.findByLabelText('Rayon (mètres)'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Utiliser ma position' }))

    expect((await screen.findByRole('alert')).textContent).toMatch(/rayon/i)
    expect(await workplaceRepo.get()).toBeUndefined()
  })

  it('shows the saved workplace when reopened (criterion 4)', async () => {
    const { services } = createTestServices(at(9), {
      workplace: { latitude: 48.85, longitude: 2.3, radiusM: 250, label: 'Bureau' },
    })
    render(<WorkplaceSetting workplace={services.workplace} />)

    await waitFor(() => expect(saved().textContent).toContain('Bureau'))
    expect(saved().textContent).toContain('250 m')
  })
})
