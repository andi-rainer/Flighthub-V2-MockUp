import { ChevronRight, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { areaOn } from '../../modules'
import { addVersion, nextAfter, splitOn, splitSum, TODAY, type OperationKind, type SplitPart } from '../../kinds'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Badge, Button, ConfirmDelete, Drawer, Field, field, Row, Section, Switch } from '../../ui'
import { dmy } from '../aircraft/parts'

const pilotKey = 'pilot'

/** Who pays, in words: "50 % Pilot, 50 % Kostenstelle Verein allgemein". */
function useSplitText() {
  const { ledger } = useApp()
  return (split: SplitPart[]) => split.map((p) => `${p.percent} % ${p.target.kind === 'pilot' ? 'Pilot' : ledger.costCenters.find((c) => c.id === (p.target as { id: string }).id)?.name ?? '?'}`).join(', ')
}

/** The operation kinds of the club: name, who pays, on or off. The prices are kept at the aircraft. */
export default function Kinds() {
  const { kinds, setKinds, modules } = useApp()
  const { guarded } = useSession()
  const [editing, setEditing] = useState<OperationKind | 'new' | null>(null)
  const [old, setOld] = useState(false)
  const text = useSplitText()
  const commit = (next: OperationKind[]) => guarded('settings.edit.system', () => setKinds(next))
  const archived = kinds.filter((k) => k.archived)
  return (
    <div className="max-w-3xl">
      <Section title="Betriebsarten" action={<Button onClick={() => setEditing('new')}><Plus size={14} /> Betriebsart</Button>}>
        {kinds.filter((k) => old || !k.archived).map((k) => {
          const next = nextAfter(k.splits, TODAY)
          return (
            <Row key={k.id} onClick={() => setEditing(k)}
              label={<span className="flex flex-wrap items-center gap-2">{k.name} {k.manifest && <Badge tone="info">Flüge aus dem Manifest</Badge>} {!areaOn(modules, k.area) && <Badge>Betrieb ausgeschaltet</Badge>} {k.archived && <Badge>archiviert</Badge>}</span>}
              hint={<>{text(splitOn(k))}{next && <><br />ab {dmy(next.since)}: {text(next.split)}</>}</>}>
              {!k.archived && <Switch checked={k.active} disabled={k.manifest} label={`${k.name} wählbar`} onChange={(v) => commit(kinds.map((x) => (x.id === k.id ? { ...x, active: v } : x)))} />}
              <ChevronRight size={16} className="text-muted" />
            </Row>
          )
        })}
        {archived.length > 0 && <button onClick={() => setOld(!old)} className="px-5 py-3 text-sm text-brand">{old ? 'Archivierte ausblenden' : `Archivierte anzeigen (${archived.length})`}</button>}
      </Section>
      {editing && <KindDrawer kind={editing} onClose={() => setEditing(null)} onSave={(k) => { commit(kinds.some((x) => x.id === k.id) ? kinds.map((x) => (x.id === k.id ? k : x)) : [...kinds, k]); setEditing(null) }} onDelete={(id) => { commit(kinds.filter((x) => x.id !== id)); setEditing(null) }} />}
    </div>
  )
}

function KindDrawer({ kind, onSave, onDelete, onClose }: { kind: OperationKind | 'new'; onSave: (k: OperationKind) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const { ledger, entries, kinds } = useApp()
  const text = useSplitText()
  const cur = kind === 'new' ? undefined : kind
  const used = !!cur && entries.some((e) => e.kind === cur.name)
  const before = splitOn(cur)
  const [name, setName] = useState(cur?.name ?? '')
  const [split, setSplit] = useState<SplitPart[]>(before)
  const [since, setSince] = useState(TODAY)
  const changed = !cur || JSON.stringify(split) !== JSON.stringify(before)
  const sum = splitSum(split)
  const taken = kinds.some((k) => k.id !== cur?.id && k.name.toLowerCase() === name.trim().toLowerCase())
  const valid = !!name.trim() && !taken && sum === 100 && split.every((p) => p.target.kind === 'pilot' || p.target.id) && since >= TODAY
  const keyOf = (p: SplitPart) => (p.target.kind === 'pilot' ? pilotKey : p.target.id)
  const setTarget = (i: number, key: string) => setSplit((s) => s.map((p, k) => (k === i ? { ...p, target: key === pilotKey ? { kind: 'pilot' } : { kind: 'costCenter', id: key } } : p)))
  const centers = ledger.costCenters.filter((c) => !c.archived)
  const save = () => onSave({ ...(cur ?? { id: `k-${Date.now()}`, prices: {}, splits: [], active: true }), name: name.trim(), splits: changed ? addVersion(cur?.splits, { since, split }) : cur!.splits })
  return (
    <Drawer open title={cur ? `Betriebsart · ${cur.name}` : 'Neue Betriebsart'} onClose={onClose}
      footer={<div className="flex flex-wrap items-center justify-between gap-2">
        <div>{cur && !cur.manifest && (cur.archived ? <Button onClick={() => onSave({ ...cur, archived: false, active: true })}>Wieder verwenden</Button> : used ? <Button onClick={() => onSave({ ...cur, archived: true, active: false })}>Archivieren</Button> : <ConfirmDelete what={cur.name} onConfirm={() => onDelete(cur.id)} />)}</div>
        <div className="flex gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!valid} onClick={save}>Speichern</Button></div>
      </div>}>
      <div className="space-y-5 text-sm">
        <Field label="Name"><input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} className={`${field} w-full`} /></Field>
        {taken && <p className="text-xs text-bad">Diesen Namen gibt es schon.</p>}
        <div>
          <div className="mb-1 font-medium">Wer bezahlt</div>
          <div className="space-y-2">
            {split.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <select aria-label="Wer" value={keyOf(p)} onChange={(e) => setTarget(i, e.target.value)} className={`${field} min-w-0 flex-1`}>
                  <option value={pilotKey}>Pilot (Betriebskonto)</option>
                  {centers.map((c) => <option key={c.id} value={c.id}>Kostenstelle {c.name}</option>)}
                </select>
                <input aria-label="Prozent" inputMode="numeric" value={p.percent} onChange={(e) => setSplit((s) => s.map((x, k) => (k === i ? { ...x, percent: Number(e.target.value.replace(/\D/g, '')) || 0 } : x)))} className={`${field} w-20 text-right tabular-nums`} />
                <span className="text-muted">%</span>
                <button aria-label="Entfernen" disabled={split.length === 1} onClick={() => setSplit((s) => s.filter((_, k) => k !== i))} className="grid h-9 w-9 place-items-center rounded-md text-muted hover:bg-slate-100 disabled:opacity-30"><X size={14} /></button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button className="font-medium text-brand hover:underline" onClick={() => setSplit((s) => [...s, { target: { kind: 'costCenter', id: centers[0]?.id ?? '' }, percent: Math.max(0, 100 - sum) }])}>+ Aufteilung</button>
            <span className={sum === 100 ? 'text-muted' : 'font-medium text-bad'}>Summe {sum} %{sum !== 100 && ' · muss 100 ergeben'}</span>
          </div>
        </div>
        {changed && <Field label="Gilt ab"><input type="date" aria-label="Gilt ab" min={TODAY} value={since} onChange={(e) => setSince(e.target.value)} className={`${field} w-44`} /></Field>}
        {cur && cur.splits.length > 1 && (
          <div>
            <div className="mb-1 font-medium">Versionen</div>
            <ul className="divide-y divide-line rounded-xl border border-line">{[...cur.splits].reverse().map((v) => <li key={v.since} className="px-3 py-2"><span className="font-medium">ab {dmy(v.since)}</span><div className="text-muted">{text(v.split)}</div></li>)}</ul>
          </div>
        )}
      </div>
    </Drawer>
  )
}
