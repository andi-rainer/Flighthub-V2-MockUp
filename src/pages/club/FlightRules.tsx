import type { AircraftRules } from '../../clubConfig'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Row, Section, Switch } from '../../ui'
import { NumField } from './Security'

/** When the app warns about aircraft, and the limits of reservations. */
export default function FlightRules() {
  const { aircraftRules: r, setAircraftRules, modules } = useApp()
  const { guarded } = useSession()
  const set = (p: Partial<AircraftRules>) => guarded('settings.edit.system', () => setAircraftRules({ ...r, ...p }))
  const num = (label: string, value: number, unit: string, onSave: (n: number) => void) => <Row label={label}><NumField key={value} label={label} value={value} onSave={onSave} /><span className="w-16 text-muted">{unit}</span></Row>
  const life = (i: number) => (n: number) => { const next = [...r.life] as AircraftRules['life']; next[i] = n; if (next[0] < next[1] && next[1] < next[2] && next[2] <= 100) set({ life: next }) }
  return (
    <div className="max-w-3xl space-y-4">
      <Section title="Warnschwellen der Flugzeuge">
        {num('Dokumente: erste Warnung vor dem Ablauf', r.docWarn, 'Tage', (n) => n > r.docUrgent && set({ docWarn: n }))}
        {num('Dokumente: dringend vor dem Ablauf', r.docUrgent, 'Tage', (n) => n < r.docWarn && set({ docUrgent: n }))}
        {num('Wartung und Komponenten: erste Warnung', r.life[0], '%', life(0))}
        {num('Wartung und Komponenten: zweite Warnung', r.life[1], '%', life(1))}
        {num('Wartung und Komponenten: dringend', r.life[2], '%', life(2))}
      </Section>
      {modules.charter && (
        <Section title="Reservierungen">
          <Row label="Längste Dauer begrenzen"><Switch checked={r.maxHours > 0} label="Längste Dauer begrenzen" onChange={(v) => set({ maxHours: v ? 72 : 0 })} /></Row>
          {r.maxHours > 0 && num('Längste Dauer', r.maxHours, 'Stunden', (n) => set({ maxHours: n }))}
          <Row label="Vorlaufzeit begrenzen"><Switch checked={r.leadDays > 0} label="Vorlaufzeit begrenzen" onChange={(v) => set({ leadDays: v ? 180 : 0 })} /></Row>
          {r.leadDays > 0 && num('Höchstens im Voraus', r.leadDays, 'Tage', (n) => set({ leadDays: n }))}
        </Section>
      )}
    </div>
  )
}
