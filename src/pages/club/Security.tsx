import { useState } from 'react'
import type { SecuritySettings } from '../../clubConfig'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Row, Section, Switch, field } from '../../ui'

type NumKey = Exclude<keyof SecuritySettings, 'qrLogin'>

/** Limits of public devices, the lock after wrong passwords and the QR sign-in. A value is saved when the field is left. */
export default function Security() {
  const { security, setSecurity } = useApp()
  const { guarded } = useSession()
  const set = (p: Partial<SecuritySettings>) => guarded('settings.edit.system', () => setSecurity({ ...security, ...p }))
  const num = (k: NumKey, label: string, unit: string) => <Row label={label}><NumField key={security[k]} label={label} value={security[k]} onSave={(n) => set({ [k]: n })} /><span className="w-16 text-muted">{unit}</span></Row>
  return (
    <div className="max-w-3xl space-y-4">
      <Section title="Öffentliche Geräte">
        {num('idleMin', 'Abmelden ohne Aktivität nach', 'Minuten')}
        {num('maxMin', 'Abmelden spätestens nach', 'Minuten')}
        {num('elevatedMin', 'Bestätigung für sensible Aktionen gilt', 'Minuten')}
      </Section>
      <Section title="Anmeldung">
        {num('maxWrong', 'Sperre nach falschen Passwörtern', 'Versuchen')}
        {num('lockMin', 'Dauer der Sperre', 'Minuten')}
        <Row label="Anmeldung mit QR-Code"><Switch checked={security.qrLogin} label="Anmeldung mit QR-Code" onChange={(v) => set({ qrLogin: v })} /></Row>
      </Section>
    </div>
  )
}

/** A whole number above 0, saved on leaving the field. */
export function NumField({ label, value, onSave, width = 'w-20' }: { label: string; value: number; onSave: (n: number) => void; width?: string }) {
  const [v, setV] = useState(String(value))
  const n = Number(v.replace(',', '.'))
  const save = () => { if (Number.isFinite(n) && n > 0) { if (n !== value) onSave(n) } else setV(String(value)) }
  return <input aria-label={label} inputMode="decimal" value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.,]/g, ''))} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className={`${field} ${width} text-right tabular-nums`} />
}
