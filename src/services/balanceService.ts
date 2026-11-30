import {
  balanceBetween,
  creditMs,
  dayBalance,
  dayGoalMs,
  dueMs,
  halfDayGoalMs,
  workedMs,
  type BalanceExtras,
} from '@/services/balance'
import {
  addDays,
  dayKeyBounds,
  monthBounds,
  startOfWeek,
  toDayKey,
  toMonthKey,
  type DayKey,
  type MonthKey,
} from '@/services/calendar'
import type { HolidayService } from '@/services/holidayService'
import { ABSENCE_TYPES, type HalfDayType } from '@/services/models/halfDay'
import { DEFAULT_SETTINGS, type Settings } from '@/services/models/settings'
import type { WorkPeriod } from '@/services/models/workPeriod'
import type { Clock } from '@/services/ports/clock'
import type { HalfDayRepository } from '@/services/ports/halfDayRepository'
import type { SettingsRepository } from '@/services/ports/settingsRepository'
import type { WorkPeriodRepository } from '@/services/ports/workPeriodRepository'

export type WeekSummary = {
  /** Balance of the current week's finished days (up to yesterday). */
  balanceMs: number
  dayGoalMs: number
  /** Today, shown apart: completed work and what is owed today. */
  today: { workedMs: number; goalMs: number }
}

export type MonthSummary = {
  month: MonthKey
  /** Balance of the month's finished days. */
  balanceMs: number
  /** The month's weeks (Monday first), each limited to its days in the month. */
  weeks: { start: DayKey; balanceMs: number }[]
  /** Overtime counter: every finished day since the first recorded day. */
  totalMs: number
}

/** Home screen: balances of finished days, plus what is owed today. */
export type Overview = {
  weekMs: number
  monthMs: number
  totalMs: number
  /** Balance of each finished day of the current week. */
  weekDays: { day: DayKey; balanceMs: number }[]
  today: {
    dueMs: number
    creditMs: number
    /** What gives the credit, morning first: a public holiday, or each absent half-day. */
    credits: { kind: HalfDayType | 'holiday'; ms: number }[]
    /** Worked day, public holiday, full day of absence, or day off (nothing owed). */
    kind: 'worked' | 'holiday' | 'absence' | 'off'
    halves: { am: HalfDayType | null; pm: HalfDayType | null }
  }
}

export type BalanceService = {
  currentMonth(): MonthKey
  getWeek(): Promise<WeekSummary>
  getMonth(month: MonthKey): Promise<MonthSummary>
  getOverview(): Promise<Overview>
}

type BalanceData = { settings: Settings; periods: WorkPeriod[]; extras: BalanceExtras }

const maxDay = (a: DayKey, b: DayKey) => (a > b ? a : b)
const minDay = (a: DayKey, b: DayKey) => (a < b ? a : b)

/**
 * Balances only cover finished days (up to yesterday) and start on the first
 * recorded day (period or half-day): nothing is owed before the app was used.
 */
export function createBalanceService(
  periods: WorkPeriodRepository,
  settingsRepo: SettingsRepository,
  halfDays: HalfDayRepository,
  holidays: HolidayService,
  clock: Clock,
): BalanceService {
  async function firstRecordedDay(): Promise<DayKey | undefined> {
    const [period, halfDay] = await Promise.all([periods.getFirst(), halfDays.getFirst()])
    const days = [period && toDayKey(period.startedAt), halfDay?.day].filter(
      (day): day is DayKey => day !== undefined,
    )
    return days.sort()[0]
  }

  /** Everything needed to compute balances of the days in [from, to). */
  async function load(from: DayKey, to: DayKey): Promise<BalanceData> {
    const [rangeStart] = dayKeyBounds(from)
    const [rangeEnd] = dayKeyBounds(to)
    const [settings, rangePeriods, rangeHalfDays, rangeHolidays] = await Promise.all([
      settingsRepo.get().then((s) => ({ ...DEFAULT_SETTINGS, ...s })),
      periods.getOverlapping(rangeStart, rangeEnd),
      halfDays.getBetween(from, to),
      holidays.getBetween(from, to),
    ])
    return {
      settings,
      periods: rangePeriods,
      extras: { halfDays: rangeHalfDays, holidays: rangeHolidays.map((h) => h.day) },
    }
  }

  /** Balance of [from, to), clipped to [first recorded day, today). */
  function balance(data: BalanceData, from: DayKey, to: DayKey, first: DayKey, today: DayKey) {
    const start = maxDay(from, first)
    const end = minDay(to, today)
    return start < end ? balanceBetween(start, end, data.periods, data.settings, data.extras) : 0
  }

  return {
    currentMonth: () => toMonthKey(toDayKey(clock.now())),

    async getWeek() {
      const today = toDayKey(clock.now())
      const monday = startOfWeek(today)
      const [data, first] = await Promise.all([load(monday, addDays(today, 1)), firstRecordedDay()])
      return {
        balanceMs: first ? balance(data, monday, today, first, today) : 0,
        dayGoalMs: dayGoalMs(data.settings),
        today: { workedMs: workedMs(today, data.periods), goalMs: dueMs(today, data.settings) },
      }
    },

    async getMonth(month) {
      const today = toDayKey(clock.now())
      const [monthStart, monthEnd] = monthBounds(month)
      const first = await firstRecordedDay()
      if (!first) return { month, balanceMs: 0, weeks: [], totalMs: 0 }

      const data = await load(minDay(first, monthStart), maxDay(today, monthEnd))
      const weeks: MonthSummary['weeks'] = []
      for (let monday = startOfWeek(monthStart); monday < monthEnd; monday = addDays(monday, 7)) {
        const start = maxDay(maxDay(monday, monthStart), first)
        const end = minDay(minDay(addDays(monday, 7), monthEnd), today)
        if (start < end) weeks.push({ start, balanceMs: balance(data, start, end, first, today) })
      }
      return {
        month,
        balanceMs: balance(data, monthStart, monthEnd, first, today),
        weeks,
        totalMs: balance(data, first, today, first, today),
      }
    },

    async getOverview() {
      const today = toDayKey(clock.now())
      const monday = startOfWeek(today)
      const [monthStart, monthEnd] = monthBounds(toMonthKey(today))
      const first = await firstRecordedDay()
      const from = first ? minDay(first, minDay(monday, monthStart)) : today
      const data = await load(from, addDays(today, 1))

      const todayHalves = (data.extras.halfDays ?? []).filter((entry) => entry.day === today)
      const halfOf = (half: 'am' | 'pm') => todayHalves.find((e) => e.half === half)?.type ?? null
      const halves = { am: halfOf('am'), pm: halfOf('pm') }
      const credit = creditMs(today, data.settings, data.extras)
      const credits: Overview['today']['credits'] =
        credit === 0
          ? []
          : data.extras.holidays?.includes(today)
            ? [{ kind: 'holiday', ms: credit }]
            : [halves.am, halves.pm]
                .filter(
                  (type): type is HalfDayType => type !== null && ABSENCE_TYPES.includes(type),
                )
                .map((kind) => ({ kind, ms: halfDayGoalMs(data.settings) }))
      const due = dueMs(today, data.settings)
      const kind: Overview['today']['kind'] =
        due === 0
          ? 'off'
          : credits.some((c) => c.kind === 'holiday')
            ? 'holiday'
            : credit >= due
              ? 'absence'
              : 'worked'
      const todayInfo: Overview['today'] = { dueMs: due, creditMs: credit, credits, kind, halves }
      if (!first) return { weekMs: 0, monthMs: 0, totalMs: 0, weekDays: [], today: todayInfo }

      const weekDays: Overview['weekDays'] = []
      for (let day = maxDay(monday, first); day < today; day = addDays(day, 1)) {
        weekDays.push({ day, balanceMs: dayBalance(day, data.periods, data.settings, data.extras) })
      }
      return {
        weekMs: balance(data, monday, today, first, today),
        monthMs: balance(data, monthStart, monthEnd, first, today),
        totalMs: balance(data, first, today, first, today),
        weekDays,
        today: todayInfo,
      }
    },
  }
}
