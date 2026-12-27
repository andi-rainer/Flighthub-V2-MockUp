import clsx from 'clsx'
import { AlertTriangle, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, Banner, Button, Drawer } from '../../ui'
import { dutyStates, dutyText } from './memberDocs'
import { CATEGORY_LABELS, PERMISSION_CATALOG, labelOf, permissionsFor, type Assignment, type Grants } from '../../permissions'
import { useApp } from '../../state'

/** Assign a function: pick it and see what the person is allowed to do with it and which documents it needs. Nothing is saved before the button at the bottom. */
export default function FunctionAssign({ open, memberId, person, current, grants, onClose, onSave }: {
  open: boolean; memberId: string; person: string; current: Assignment[]; grants: Grants; onClose: () => void; onSave: (a: Assignment) => void
}) {
  const { functions: FUNCTIONS, requirements, docTypes, docsOf } = useApp()
  const [fn, setFn] = useState('')
  useEffect(() => { if (open) setFn('') }, [open])
  const before = permissionsFor(current, grants)
  const after = permissionsFor(fn ? [...current, { fn }] : current, grants)
  const added = PERMISSION_CATALOG.filter((p) => after.has(p.code) && !before.has(p.code))
  const sensitive = added.filter((p) => p.sensitive)
  const free = FUNCTIONS.filter((x) => !current.some((a) => a.fn === x.code))
  const missing = fn ? dutyStates([fn], requirements, docsOf(memberId), docTypes).filter((d) => d.state === 'fehlt' || d.state === 'abgelaufen') : []
  const groups = [...new Set(free.map((x) => x.group))]
  return (
    <Drawer open={open} title={`Funktion zuweisen: ${person}`} onClose={onClose}
      footer={<Button variant="primary" size="lg" className="w-full" disabled={!fn} onClick={() => onSave({ fn })}><Check size={18} /> Funktion zuweisen</Button>}>
      <div className="space-y-6">
          <section>
            {free.length === 0 && <p className="text-sm text-muted">{person} hat bereits alle Funktionen.</p>}
            <div className="space-y-3">
              {groups.map((g) => (
                <div key={g}>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{g}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {free.filter((x) => x.group === g).map((x) => (
                      <button key={x.code} onClick={() => setFn(x.code)} className={clsx('rounded-xl border px-3 py-2.5 text-left text-sm', fn === x.code ? 'border-brand bg-brand-soft font-medium text-brand' : 'border-line hover:bg-slate-50')}>
                        {x.name}<span className="block text-xs font-normal text-muted">{(grants[x.code] ?? []).length} Rechte</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

        {missing.length > 0 && (
          <section>
            <h3 className="mb-2 text-sm font-semibold">Dokumente</h3>
            <div className="space-y-1.5">{missing.map((d) => <div key={d.req.id} className="flex items-center justify-between gap-2 text-sm">{dutyText(d)}<Badge tone={d.rests ? 'bad' : 'warn'}>{d.rests ? 'Funktion ruht' : d.req.must ? 'Pflicht' : 'empfohlen'}</Badge></div>)}</div>
          </section>
        )}
        {fn && (
          <section>
            <h3 className="mb-2 text-sm font-semibold">Das ändert sich für {person}</h3>
            {added.length === 0 ? <p className="text-sm text-muted">Keine zusätzlichen Rechte, {person} darf das bereits.</p> : (
              <div className="space-y-2">
                <p className="text-sm">{person} bekommt <b>{added.length} zusätzliche Rechte</b>:</p>
                <div className="space-y-1">
                  {[...new Set(added.map((p) => p.category))].map((c) => (
                    <details key={c} className="rounded-lg border border-line">
                      <summary className="cursor-pointer px-3 py-2 text-sm">{CATEGORY_LABELS[c]} <span className="text-muted">({added.filter((p) => p.category === c).length})</span></summary>
                      <ul className="space-y-1 border-t border-line px-3 py-2 text-sm">{added.filter((p) => p.category === c).map((p) => <li key={p.code}>{labelOf(p.code)}</li>)}</ul>
                    </details>
                  ))}
                </div>
                {sensitive.length > 0 && <Banner tone="warn"><span className="flex items-start gap-2"><AlertTriangle size={16} className="mt-0.5 shrink-0" /><span>Dazu gehören {sensitive.length} sensible Rechte, die auf öffentlichen Geräten eine zusätzliche Bestätigung brauchen.</span></span></Banner>}
              </div>
            )}
          </section>
        )}
      </div>
    </Drawer>
  )
}
