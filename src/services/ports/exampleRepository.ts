import type { Example } from '@/services/models/example'

/** Port implemented by the data layer. */
export interface ExampleRepository {
  getAll(): Promise<Example[]>
}
