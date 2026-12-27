import { useState } from 'react'
import { useSession } from '../../session/session'
import { flightNo, useApp, type Load } from '../../state'
import { Button, Drawer } from '../../ui'
import { useActor } from '../tickets/parts'
import type { ManifestDay } from './data'
import { nowHm } from './settleStore'

export const STRIKE_REASONS = ['Wetter', 'Technik', 'Zu wenig Springer', 'Pilot verhindert'] as const

/** Takes a flight off the day. With people on it a reason is needed; they are waiting again afterwards. */
export default function StrikeDrawer({ day, load, onClose }: { day: ManifestDay; load: Load; onClose: () => void }) {
  const { loads, setLoads, setDays } = useApp()
  const { guarded } = useSession()
  const actor = useActor()
  const [reason, setReason] = useState('')
  const [other, setOther] = useState(false)
  const no = flightNo(loads, load), people = load.jumpers.length
  const strike = () => guarded('manifest.flights.delete', () => {
    if (people > 0) setDays((all) => all.map((d) => (d.id === day.id ? { ...d, struck: [...(d.struck ?? []), { no, time: load.time, people, reason: reason.trim(), by: actor, at: nowHm() }] } : d)))
    setLoads((ls) => ls.filter((x) => x.id !== load.id))
    onClose()
  })
  return (
    <Drawer open title={`Flug ${no} streichen`} onClose={onClose}
      footer={<div className="flex gap-2"><Button size="lg" className="flex-1" onClick={onClose}>Abbrechen</Button><Button size="lg" variant="danger" className="flex-[2]" disabled={people > 0 && reason.trim().length < 3} onClick={strike}>Flug streichen</Button></div>}>
      <div className="space-y-4">
        <p className="text-base">{load.time} · {people === 0 ? 'leer' : `${people} ${people === 1 ? 'Person steht' : 'Personen stehen'} danach wieder in der Warteliste`}</p>
        {people > 0 && (
          <div className="space-y-2">
            <div className="text-sm text-muted">Grund</div>
            <div className="flex flex-wrap gap-2">
              {STRIKE_REASONS.map((r) => <Button key={r} size="lg" className={!other && reason === r ? 'border-brand! bg-brand-soft! text-brand!' : undefined} onClick={() => { setOther(false); setReason(r) }}>{r}</Button>)}
              <Button size="lg" className={other ? 'border-brand! bg-brand-soft! text-brand!' : undefined} onClick={() => { setOther(true); setReason('') }}>Sonstiges</Button>
            </div>
            {other && <input autoFocus aria-label="Grund" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Was war los?" className="h-12 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand" />}
          </div>
        )}
      </div>
    </Drawer>
  )
}
