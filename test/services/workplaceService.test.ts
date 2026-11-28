import { describe, expect, it } from 'vitest'
import { createWorkplaceService, WorkplaceError } from '@/services/workplaceService'
import {
  createFakeGeocoder,
  createFakeLocation,
  createInMemoryWorkplaceRepository,
} from '../helpers/fakes'

function setup() {
  const repo = createInMemoryWorkplaceRepository()
  const location = createFakeLocation({ latitude: 45.764, longitude: 4.8357 })
  const service = createWorkplaceService(repo, createFakeGeocoder(), location)
  return { repo, service }
}

describe('WorkplaceService', () => {
  it('saves my current position as the workplace (criterion 1)', async () => {
    const { service, repo } = setup()

    await service.saveFromPosition(150)

    expect(await repo.get()).toEqual({
      latitude: 45.764,
      longitude: 4.8357,
      radiusM: 150,
      label: 'Position GPS 45.76400, 4.83570',
    })
  })

  it('converts an address to coordinates and saves it (criterion 2)', async () => {
    const { service, repo } = setup()

    await service.saveFromAddress('20 av de Ségur, Paris', 100)

    expect(await repo.get()).toEqual({
      latitude: 48.850699,
      longitude: 2.308628,
      radiusM: 100,
      label: '20 Avenue de Ségur 75007 Paris',
    })
  })

  it('refuses an unknown address', async () => {
    const { service, repo } = setup()
    await expect(service.saveFromAddress('nulle part', 100)).rejects.toThrow(/introuvable/)
    expect(await repo.get()).toBeUndefined()
  })

  it('saves GPS coordinates', async () => {
    const { service, repo } = setup()
    await service.saveFromCoordinates({ latitude: 43.6, longitude: 1.44 }, 200)
    expect(await repo.get()).toMatchObject({ latitude: 43.6, longitude: 1.44, radiusM: 200 })
  })

  it('refuses a negative or zero radius (criterion 3)', async () => {
    const { service, repo } = setup()
    await expect(service.saveFromPosition(0)).rejects.toThrow(WorkplaceError)
    await expect(service.saveFromAddress('Ségur', -50)).rejects.toThrow(/rayon/i)
    expect(await repo.get()).toBeUndefined()
  })

  it('refuses coordinates out of range', async () => {
    const { service } = setup()
    await expect(service.saveFromCoordinates({ latitude: 91, longitude: 0 }, 100)).rejects.toThrow(
      WorkplaceError,
    )
  })
})
