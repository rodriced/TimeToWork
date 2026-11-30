import type { HalfDayEntry } from '@/services/models/halfDay'
import type { Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Workplace } from '@/services/models/workplace'

/** Everything the user enters. The holidays cache is not part of it. */
export type AppData = {
  settings: Settings
  workplace: Workplace
  periods: Omit<WorkPeriod, 'id'>[]
  halfDays: HalfDayEntry[]
}
