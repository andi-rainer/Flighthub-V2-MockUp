import { isoOf } from '../../kinds'
import type { FlightTimes, LogEntry } from '../../state'

/** Sorts entries of the Bordbuch: newest first, by day and off-block time. */
export const entryKey = (e: Pick<LogEntry, 'date' | 'times'>) => `${isoOf(e.date)} ${e.times?.off ?? '00:00'}`
export interface Counters { hobbs?: number; tach?: number }
export const COUNTER_NAME: Record<keyof Counters, string> = { hobbs: 'Hobbs', tach: 'Tach' }
const h1 = (n: number) => n.toLocaleString('de-AT', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

/**
 * The entries of an aircraft follow each other without a gap: no overlap, the departure is the last destination, the counters go on. What
 * does not fit is a warning, never a lock: the book may have to be completed afterwards.
 */
export function sequenceWarnings(e: { id?: number; aircraft: string; date: string; from: string; to: string; times: FlightTimes; minutes: number; blockMin?: number; counters?: Counters }, entries: LogEntry[]): string[] {
  const out: string[] = []
  const others = entries.filter((x) => x.aircraft === e.aircraft && x.id !== e.id)
  const key = entryKey(e)
  const clash = others.find((x) => x.date === e.date && x.times?.off && x.times.on && e.times.off && e.times.on && x.times.off < e.times.on && x.times.on > e.times.off)
  if (clash) out.push(`Überschneidet sich mit dem Flug ${clash.times!.off}–${clash.times!.on} (${clash.pilot}).`)
  const sorted = [...others].sort((a, b) => entryKey(b).localeCompare(entryKey(a)))
  const before = sorted.find((x) => entryKey(x) < key), after = [...sorted].reverse().find((x) => entryKey(x) > key)
  if (before && e.from && before.to !== e.from) out.push(`Der letzte Flug endete in ${before.to}, nicht in ${e.from}.`)
  if (after && e.to && after.from !== e.to) out.push(`Der nächste Flug beginnt in ${after.from}, nicht in ${e.to}.`)
  for (const k of ['hobbs', 'tach'] as const) {
    const now = e.counters?.[k], last = sorted.find((x) => entryKey(x) < key && x.counters?.[k] !== undefined)?.counters?.[k]
    if (now === undefined || last === undefined) continue
    const ran = now - last, want = (k === 'hobbs' ? e.blockMin ?? e.minutes : e.minutes) / 60
    if (ran < 0) out.push(`${COUNTER_NAME[k]} ${h1(now)} liegt unter dem letzten Stand ${h1(last)}.`)
    else if (Math.abs(ran - want) > 0.2) out.push(`${COUNTER_NAME[k]} lief ${h1(ran)} h, der Flug dauerte ${h1(want)} h.`)
  }
  return out
}
