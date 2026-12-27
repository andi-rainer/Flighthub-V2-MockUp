import clsx from 'clsx'
import { ChevronRight, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Badge, Button, ConfirmDelete, Drawer, Field, Row, Section, Segmented, field } from '../../ui'
import { requirementText, type DocType, type Requirement, type Validity } from './memberDocs'

const PERM = 'documents.definitions.manage'
const VALIDITY: Record<Validity, string> = { datum: 'Ablaufdatum', dauer: 'Feste Dauer', unbefristet: 'Unbefristet' }

/** Which documents the club asks for, and which function needs which of them. */
export default function DocSetup() {
  const { docTypes, setDocTypes, requirements, setRequirements, functions } = useApp()
  const { guarded } = useSession()
  const [type, setType] = useState<DocType | 'new' | null>(null)
  const [fn, setFn] = useState<string | null>(null)
  const usedBy = (id: string) => functions.filter((f) => (requirements[f.code] ?? []).some((r) => r.anyOf.includes(id)))
  return (
    <div className="max-w-3xl space-y-4">
      <Section title="Pflichten je Funktion">
        {functions.map((f) => {
          const list = requirements[f.code] ?? []
          return (
            <Row key={f.code} label={f.name} onClick={() => setFn(f.code)}
              hint={list.length > 0 ? list.map((r) => `${requirementText(r, docTypes)}${!r.must ? ' (empfohlen)' : r.effect === 'ruht' ? ' (sonst ruht die Funktion)' : ''}`).join(' · ') : 'keine'}>
              <ChevronRight size={16} className="text-muted" />
            </Row>
          )
        })}
      </Section>
      <Section title="Dokumentarten" action={<Button onClick={() => setType('new')}><Plus size={14} /> Dokumentart</Button>}>
        {docTypes.map((t) => (
          <Row key={t.id} label={t.name} onClick={() => setType(t)} hint={`${VALIDITY[t.validity]}${t.validity === 'dauer' ? `: ${t.months} Monate` : ''}${t.validity === 'unbefristet' ? '' : ` · Vorwarnung ${t.warnDays} Tage`}`}>
            <ChevronRight size={16} className="text-muted" />
          </Row>
        ))}
      </Section>
      {type && <TypeDrawer type={type} usedBy={type === 'new' ? [] : usedBy(type.id).map((f) => f.name)} onClose={() => setType(null)}
        onSave={(t) => guarded(PERM, () => { setDocTypes(docTypes.some((x) => x.id === t.id) ? docTypes.map((x) => (x.id === t.id ? t : x)) : [...docTypes, t]); setType(null) })}
        onDelete={(id) => guarded(PERM, () => { setDocTypes(docTypes.filter((x) => x.id !== id)); setType(null) })} />}
      {fn && <DutyDrawer key={fn} name={functions.find((f) => f.code === fn)?.name ?? ''} start={requirements[fn] ?? []} types={docTypes} onClose={() => setFn(null)}
        onSave={(list) => guarded(PERM, () => { setRequirements({ ...requirements, [fn]: list }); setFn(null) })} />}
    </div>
  )
}

function TypeDrawer({ type, usedBy, onSave, onDelete, onClose }: { type: DocType | 'new'; usedBy: string[]; onSave: (t: DocType) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const { docsOfAll } = useApp()
  const cur = type === 'new' ? undefined : type
  const [d, setD] = useState<DocType>(cur ?? { id: `d-${Date.now()}`, name: '', validity: 'datum', warnDays: 45 })
  const ok = d.name.trim() !== '' && (d.validity !== 'dauer' || (d.months ?? 0) > 0)
  const recorded = cur ? docsOfAll().filter((x) => x.typeId === cur.id).length : 0
  const blocked = usedBy.length > 0 ? `Pflicht für ${usedBy.join(', ')}` : recorded > 0 ? `Bei ${recorded} Personen erfasst` : undefined
  return (
    <Drawer open title={cur ? cur.name : 'Neue Dokumentart'} onClose={onClose}
      footer={<div className="flex items-center justify-between gap-2"><div>{cur && <ConfirmDelete what={cur.name} blocked={blocked} onConfirm={() => onDelete(cur.id)} />}</div><div className="flex gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!ok} onClick={() => onSave({ ...d, name: d.name.trim() })}>Speichern</Button></div></div>}>
      <div className="space-y-4">
        <Field label="Name"><input aria-label="Name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={`${field} w-full`} /></Field>
        <div><div className="mb-1 text-sm font-medium">Gültigkeit</div><Segmented<Validity> value={d.validity} onChange={(v) => setD({ ...d, validity: v, months: v === 'dauer' ? d.months ?? 12 : undefined })} options={(Object.keys(VALIDITY) as Validity[]).map((v) => ({ value: v, label: VALIDITY[v] }))} /></div>
        {d.validity === 'dauer' && <Field label="Dauer in Monaten"><input aria-label="Dauer in Monaten" inputMode="numeric" value={d.months ?? ''} onChange={(e) => setD({ ...d, months: Number(e.target.value.replace(/\D/g, '')) })} className={`${field} w-24`} /></Field>}
        {d.validity !== 'unbefristet' && <Field label="Vorwarnung in Tagen"><input aria-label="Vorwarnung in Tagen" inputMode="numeric" value={d.warnDays} onChange={(e) => setD({ ...d, warnDays: Number(e.target.value.replace(/\D/g, '')) })} className={`${field} w-24`} /></Field>}
        {blocked && <p className="text-xs text-muted">{blocked}</p>}
      </div>
    </Drawer>
  )
}

function DutyDrawer({ name, start, types, onSave, onClose }: { name: string; start: Requirement[]; types: DocType[]; onSave: (r: Requirement[]) => void; onClose: () => void }) {
  const [list, setList] = useState(start)
  const patch = (id: string, p: Partial<Requirement>) => setList(list.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const toggle = (r: Requirement, id: string) => patch(r.id, { anyOf: r.anyOf.includes(id) ? r.anyOf.filter((x) => x !== id) : [...r.anyOf, id] })
  const ok = list.every((r) => r.anyOf.length > 0)
  return (
    <Drawer open title={`Pflichten: ${name}`} onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!ok} onClick={() => onSave(list)}>Speichern</Button></div>}>
      <div className="space-y-4">
        {list.map((r) => (
          <div key={r.id} className="space-y-3 rounded-xl border border-line p-4">
            <div className="flex items-start justify-between gap-2"><div className="text-sm font-medium">{r.anyOf.length > 0 ? requirementText(r, types) : 'Dokumentart wählen'} {r.anyOf.length > 1 && <Badge>eines genügt</Badge>}</div><button aria-label="Anforderung entfernen" onClick={() => setList(list.filter((x) => x.id !== r.id))} className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-slate-100"><X size={14} /></button></div>
            <div className="flex flex-wrap gap-1.5">{types.map((t) => <button key={t.id} onClick={() => toggle(r, t.id)} className={clsx('rounded-lg border px-2.5 py-1 text-xs', r.anyOf.includes(t.id) ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:bg-slate-50')}>{t.name}</button>)}</div>
            <div className="flex flex-wrap gap-3">
              <Segmented<'ja' | 'nein'> value={r.must ? 'ja' : 'nein'} onChange={(v) => patch(r.id, v === 'ja' ? { must: true } : { must: false, effect: 'hinweis' })} options={[{ value: 'ja', label: 'Pflicht' }, { value: 'nein', label: 'Empfohlen' }]} />
              {r.must && <Segmented<Requirement['effect']> value={r.effect} onChange={(v) => patch(r.id, { effect: v })} options={[{ value: 'hinweis', label: 'Nur Hinweis' }, { value: 'ruht', label: 'Funktion ruht' }]} />}
            </div>
          </div>
        ))}
        <Button onClick={() => setList([...list, { id: `r-${Date.now()}`, anyOf: [], must: true, effect: 'hinweis' }])}><Plus size={14} /> Anforderung</Button>
      </div>
    </Drawer>
  )
}
