import { Lock, Unlock } from 'lucide-react'
import { useState } from 'react'
import { TODAY_ISO, useApp } from '../../state'
import { Button, Drawer, Field, field } from '../../ui'
import { useActor } from '../tickets/parts'
import { lockedReason } from './data'
import { dmy, useAircraft } from './parts'

/** Says why an aircraft is locked. Whoever may, locks it by hand, opens it again or allows a flight in spite of the lock (with a reason). */
export default function LockBar({ id }: { id: string }) {
  const { ac, d, editAs, mayEdit } = useAircraft(id)
  const { can } = useApp()
  const actor = useActor()
  const [mode, setMode] = useState<null | 'lock' | 'exception'>(null)
  const [reason, setReason] = useState('')
  const [until, setUntil] = useState(TODAY_ISO)
  const why = lockedReason(ac.status, d, TODAY_ISO)
  const ex = d.exception && d.exception.until >= TODAY_ISO ? d.exception : undefined
  const perm = mode === 'exception' ? 'aircraft.lock.override' : 'aircraft.edit'
  const close = () => { setMode(null); setReason(''); setUntil(TODAY_ISO) }
  const save = () => { editAs(perm, (x) => ({ ...x, ...(mode === 'lock' ? { lock: { reason: reason.trim(), by: actor, at: TODAY_ISO } } : { exception: { reason: reason.trim(), until, by: actor, at: TODAY_ISO } }) })); close() }
  return (
    <>
      {why ? (
        <div className={`mb-4 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm ${ex ? 'bg-warn-soft text-amber-900' : 'bg-bad-soft text-bad'}`}>
          <Lock size={16} />
          <span className="min-w-0 flex-1 basis-60"><b>Gesperrt: {why}</b>{d.lock && <span className="block">{d.lock.by}, {dmy(d.lock.at)}</span>}{ex && <span className="block">Ausnahme bis {dmy(ex.until)}: {ex.reason} ({ex.by})</span>}</span>
          {d.lock && mayEdit && <Button onClick={() => editAs('aircraft.edit', (x) => ({ ...x, lock: undefined }))}><Unlock size={14} /> Sperre aufheben</Button>}
          {can('aircraft.lock.override') && (ex ? <Button onClick={() => editAs('aircraft.lock.override', (x) => ({ ...x, exception: undefined }))}>Ausnahme beenden</Button> : <button onClick={() => setMode('exception')} className="text-sm underline underline-offset-2">Ausnahme erlauben</button>)}
        </div>
      ) : mayEdit && <button onClick={() => setMode('lock')} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><Lock size={14} /> Flugzeug sperren</button>}
      {mode && (
        <Drawer open title={mode === 'lock' ? `${ac.reg} sperren` : `Ausnahme für ${ac.reg}`} onClose={close}
          footer={<div className="flex justify-end gap-2"><Button onClick={close}>Abbrechen</Button><Button variant="primary" disabled={reason.trim().length < 3 || until < TODAY_ISO} onClick={save}>{mode === 'lock' ? 'Sperren' : 'Ausnahme erlauben'}</Button></div>}>
          <div className="space-y-4 text-sm">
            {mode === 'exception' && <p>{why}</p>}
            <Field label="Grund"><input autoFocus aria-label="Grund" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={mode === 'lock' ? 'z. B. Reifen beschädigt' : 'z. B. Überführungsflug zur Wartung'} className={`${field} w-full`} /></Field>
            {mode === 'exception' && <Field label="Gilt bis"><input type="date" aria-label="Gilt bis" min={TODAY_ISO} value={until} onChange={(e) => setUntil(e.target.value)} className={`${field} w-44`} /></Field>}
          </div>
        </Drawer>
      )}
    </>
  )
}
