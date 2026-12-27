import { useApp } from '../../state'
import type { Detail } from '../aircraft/data'
import { COUNTER_NAME, type Counters } from './sequence'

export type CounterText = { hobbs: string; tach: string }
export const NO_COUNTERS: CounterText = { hobbs: '', tach: '' }
const KEYS = ['hobbs', 'tach'] as const
const on = (d: Detail) => KEYS.filter((k) => d.counters?.[k])
const num = (v: string) => Number(v.replace(',', '.'))
/** The readings after the flight of the counters that are switched on for the aircraft; `missing` names the first one without a number. */
export function readCounters(d: Detail, v: CounterText): { value?: Counters; missing?: string } {
  const keys = on(d)
  const bad = keys.find((k) => v[k].trim() === '' || !Number.isFinite(num(v[k])))
  return bad ? { missing: COUNTER_NAME[bad] } : { value: keys.length ? Object.fromEntries(keys.map((k) => [k, num(v[k])])) : undefined }
}

/** The hour counters of the aircraft after the flight. Nothing when the aircraft has none. */
export default function CounterFields({ reg, d, value, onChange }: { reg: string; d: Detail; value: CounterText; onChange: (v: CounterText) => void }) {
  const { entries } = useApp()
  const keys = on(d)
  if (keys.length === 0) return null
  return (
    <div className="grid grid-cols-2 gap-3">
      {keys.map((k) => {
        const last = entries.find((e) => e.aircraft === reg && e.counters?.[k] !== undefined)?.counters?.[k]
        return (
          <label key={k} className="block text-sm font-medium">{COUNTER_NAME[k]} nach dem Flug
            <input inputMode="decimal" aria-label={`${COUNTER_NAME[k]} nach dem Flug`} value={value[k]} onChange={(e) => onChange({ ...value, [k]: e.target.value })} className="mt-1 h-12 w-full rounded-xl border border-line bg-surface px-3 text-base tabular-nums outline-none focus:border-brand" />
            {last !== undefined && <span className="text-xs font-normal text-muted">zuletzt {last.toLocaleString('de-AT')}</span>}
          </label>
        )
      })}
    </div>
  )
}
