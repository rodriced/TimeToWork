import type { DayKey } from '@/services/calendar'
import type { Half, HalfDayEntry } from '@/services/models/halfDay'

/** Port implemented by the data layer. */
export interface HalfDayRepository {
  /** Entries for days in [from, to). */
  getBetween(from: DayKey, to: DayKey): Promise<HalfDayEntry[]>
  set(entry: HalfDayEntry): Promise<void>
  remove(day: DayKey, half: Half): Promise<void>
}
