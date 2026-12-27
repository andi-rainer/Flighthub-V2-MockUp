import { ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { eur } from '../../data'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Badge, Button, ConfirmDelete, Drawer, Row, Section, Switch } from '../../ui'
import { dmy } from '../manifest/data'
import { pdfTemplates } from '../store/data'
import { KIND_NAME, saveCatalogItem, termsOn, type CatalogItem, type CatalogKind, type CatalogPlan } from './data'
import { field, Field } from './parts'
import { costPerTandem, type TandemCost } from './reserve'

const perm = 'vouchers.catalog.manage'
const num = (v: string) => Number(v.replace(',', '.'))
const termsText = (i: Pick<CatalogItem, 'validityMonths'>) => (i.validityMonths ? ` · ${i.validityMonths % 12 ? `${i.validityMonths} Monate` : `${i.validityMonths / 12} Jahre`} gültig` : '')

/** A number that is saved when the field is left (one confirmation, not one per key). */
function NumInput({ label, value, onSave, disabled }: { label: string; value: number; onSave: (n: number) => void; disabled?: boolean }) {
  const [text, setText] = useState(String(value))
  const n = Number(text.replace(',', '.'))
  return <input aria-label={label} inputMode="decimal" disabled={disabled} value={text} onChange={(e) => setText(e.target.value.replace(/[^\d,.]/g, ''))} onBlur={() => (text !== '' && Number.isFinite(n) && n !== value ? onSave(n) : setText(String(value)))} className={`${field} w-20 text-right tabular-nums disabled:opacity-50`} />
}

/** Rules of the sale, and what a tandem costs the club: the base of the reserve for open vouchers and tickets. */
function RulesSections({ readOnly }: { readOnly: boolean }) {
  const { saleRules, setSaleRules, tandemCost, setTandemCost } = useApp()
  const { guarded } = useSession()
  const cost = (k: keyof TandemCost, label: string) => <Row label={label}><NumInput label={label} value={tandemCost[k]} disabled={readOnly} onSave={(n) => guarded(perm, () => setTandemCost({ ...tandemCost, [k]: n }))} /><span className="w-16 text-muted">€</span></Row>
  return (
    <>
      <Section title="Regeln">
        <Row label="Gast verschiebt selbst bis"><NumInput label="Tage vor dem Termin" value={saleRules.moveDays} disabled={readOnly} onSave={(n) => guarded(perm, () => setSaleRules({ ...saleRules, moveDays: Math.round(n) }))} /><span className="w-40 text-muted">Tage vor dem Termin</span></Row>
        <Row label="Gutschein gilt als alt nach"><NumInput label="Jahre seit dem Kauf" value={saleRules.oldYears} disabled={readOnly} onSave={(n) => guarded(perm, () => setSaleRules({ ...saleRules, oldYears: Math.max(1, Math.round(n)) }))} /><span className="w-40 text-muted">Jahren</span></Row>
      </Section>
      <Section title="Variable Kosten je Tandem" action={<span className="text-sm font-semibold tabular-nums">{eur(costPerTandem(tandemCost))}</span>}>
        {cost('flight', 'Flug')}
        {cost('master', 'Tandem-Master')}
        {cost('packing', 'Packen')}
      </Section>
    </>
  )
}

/** Which vouchers and tickets exist and what they cost. A price change starts a new version today; sold vouchers and tickets keep theirs. */
export default function Catalog() {
  const { catalog, setCatalog, vouchers, tickets, can, modules, jumpCards } = useApp()
  const { guarded } = useSession()
  const [editing, setEditing] = useState<CatalogItem | CatalogKind | null>(null)
  const mayEdit = can(perm)
  const sold = (i: CatalogItem) => vouchers.filter((v) => v.typeId === i.id).length + tickets.filter((t) => t.typeId === i.id).length + jumpCards.filter((c) => c.typeId === i.id).length
  const commit = (next: CatalogItem[]) => guarded(perm, () => setCatalog(next))

  return (
    <div className="max-w-3xl space-y-4">
      {(['voucher', 'ticket', 'card'] as CatalogKind[]).filter((k) => (k === 'card' ? modules.sport : modules.tandem)).map((k) => (
        <Section key={k} title={k === 'voucher' ? 'Gutscheine' : k === 'ticket' ? 'Tickets' : 'Sprungkarten'} action={mayEdit && <Button onClick={() => setEditing(k)}><Plus size={14} /> {KIND_NAME[k]}</Button>}>
          {catalog.filter((i) => i.kind === k).map((i) => (
            <Row key={i.id} onClick={() => setEditing(i)}
              label={<span className="flex flex-wrap items-center gap-2">{i.name} {!i.active && <Badge>Ausgeschaltet</Badge>}</span>}
              hint={<><b className="font-semibold text-ink">{eur(termsOn(i, TODAY_ISO).price)}</b> seit {dmy(i.since)}{termsText(i)}{i.jumps ? ` · ${i.jumps} Sprünge` : ''}{(i.planned ?? []).map((p) => <span key={p.id}><br />{p.name ?? 'Neuer Preis'}: <b className="font-semibold text-ink">{eur(p.price)}</b> ab {dmy(p.since)}{p.until ? ` bis ${dmy(p.until)}` : ''}</span>)}<br />Code {i.prefix}-… · {sold(i)} verkauft</>}>
              {mayEdit && <Switch checked={i.active} label={`${i.name} verfügbar`} onChange={(v) => commit(catalog.map((x) => (x.id === i.id ? { ...x, active: v } : x)))} />}
              <ChevronRight size={16} className="text-muted" />
            </Row>
          ))}
        </Section>
      ))}
      {modules.tandem && <RulesSections readOnly={!mayEdit} />}
      {editing && (
        <ItemDrawer item={editing} sold={typeof editing === 'string' ? 0 : sold(editing)} readOnly={!mayEdit} onClose={() => setEditing(null)}
          onSave={(n) => { const old = catalog.find((x) => x.id === n.id); const saved = saveCatalogItem(old, n, TODAY_ISO); commit(old ? catalog.map((x) => (x.id === n.id ? saved : x)) : [...catalog, saved]); setEditing(null) }}
          onDelete={(id) => { commit(catalog.filter((x) => x.id !== id)); setEditing(null) }} />
      )}
    </div>
  )
}

function ItemDrawer({ item, sold, readOnly, onSave, onDelete, onClose }: { item: CatalogItem | CatalogKind; sold: number; readOnly: boolean; onSave: (i: CatalogItem) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const cur = typeof item === 'string' ? undefined : item
  const kind: CatalogKind = typeof item === 'string' ? item : item.kind
  const [name, setName] = useState(cur?.name ?? '')
  const [nameEn, setNameEn] = useState(cur?.nameEn ?? '')
  const [price, setPrice] = useState(cur ? String(cur.price).replace('.', ',') : '')
  const [months, setMonths] = useState(String(cur?.validityMonths ?? 36))
  const [jumps, setJumps] = useState(String(cur?.jumps ?? 10))
  const [plans, setPlans] = useState<CatalogPlan[]>(cur?.planned ?? [])
  const [prefix, setPrefix] = useState(cur?.prefix ?? '')
  const [tpl, setTpl] = useState(cur?.templateId ?? pdfTemplates.find((t) => t.type === KIND_NAME[kind])?.id ?? '')
  const [active, setActive] = useState(cur?.active ?? true)
  const p = num(price), m = Number(months)
  const prefixOk = /^[A-Z0-9]{2,10}$/.test(prefix)
  const valid = name.trim() !== '' && price.trim() !== '' && Number.isFinite(p) && p >= 0 && prefixOk && (kind !== 'voucher' || (Number.isInteger(m) && m > 0)) && (kind !== 'card' || Number(jumps) > 0)
  const changed = !!cur && (p !== cur.price || (kind === 'voucher' && m !== cur.validityMonths))
  const build = (): CatalogItem => ({ id: cur?.id ?? `p-${Date.now()}`, kind, name: name.trim(), nameEn: nameEn.trim(), price: p, validityMonths: kind === 'voucher' ? m : undefined, jumps: kind === 'card' ? Number(jumps) : undefined, planned: plans, prefix, templateId: tpl, active, since: cur?.since ?? '', history: cur?.history ?? [], description: cur?.description ?? '', features: cur?.features ?? [], shownOn: cur?.shownOn ?? [] })

  return (
    <Drawer open title={cur ? cur.name : `Neuer ${KIND_NAME[kind]}`} onClose={onClose}
      footer={readOnly ? undefined : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>{cur && <ConfirmDelete what={cur.name} blocked={sold > 0 ? `Schon ${sold}-mal verkauft. Schalte die Art stattdessen aus.` : undefined} onConfirm={() => onDelete(cur.id)} />}</div>
          <div className="flex gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!valid} onClick={() => onSave(build())}>Speichern</Button></div>
        </div>
      )}>
      <fieldset disabled={readOnly} className="space-y-5 text-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name (Deutsch)"><input value={name} onChange={(e) => setName(e.target.value)} className={`${field} w-full`} /></Field>
          <Field label="Name (English)"><input value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={`${field} w-full`} /></Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Preis">
            <div className="flex items-center gap-2"><input aria-label="Preis" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={`${field} w-28 text-right tabular-nums`} /><span className="text-muted">€{changed ? ` · ab heute, ${dmy(TODAY_ISO)}` : ''}</span></div>
          </Field>
          {kind === 'card' && <Field label="Sprünge"><input aria-label="Sprünge" inputMode="numeric" value={jumps} disabled={sold > 0} onChange={(e) => setJumps(e.target.value.replace(/\D/g, ''))} className={`${field} w-20 text-right tabular-nums disabled:opacity-60`} /></Field>}
          {kind === 'voucher' && <Field label="Gültig"><div className="flex items-center gap-2"><input aria-label="Gültigkeit in Monaten" inputMode="numeric" value={months} onChange={(e) => setMonths(e.target.value.replace(/\D/g, ''))} className={`${field} w-20 text-right tabular-nums`} /><span className="text-muted">Monate</span></div></Field>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Code-Präfix"><input aria-label="Code-Präfix" value={prefix} disabled={!!cur} onChange={(e) => setPrefix(e.target.value.toUpperCase())} className={`${field} w-full disabled:opacity-60`} />{!cur && prefix !== '' && !prefixOk && <span className="mt-1 block text-xs text-bad">2 bis 10 Großbuchstaben oder Ziffern</span>}</Field>
          {kind !== 'card' && <Field label="PDF-Vorlage"><select value={tpl} onChange={(e) => setTpl(e.target.value)} className={`${field} w-full`}>{pdfTemplates.filter((t) => t.type === KIND_NAME[kind]).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>}
        </div>
        <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5"><span className="font-medium">Verfügbar (Shop und Personal)</span><Switch checked={active} onChange={setActive} label="Verfügbar" /></div>
        <Plans plans={plans} kind={kind} months={m} onChange={setPlans} />
        {cur && cur.history.length > 0 && (
          <div>
            <div className="mb-1 font-medium">Frühere Preise</div>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {cur.history.map((h) => <li key={h.until} className="flex items-center justify-between px-3 py-2"><span className="text-muted">{dmy(h.since)} bis {dmy(h.until)}{h.validityMonths ? ` · ${h.validityMonths} Monate` : ''}</span><span className="tabular-nums">{eur(h.price)}</span></li>)}
            </ul>
          </div>
        )}
      </fieldset>
    </Drawer>
  )
}

/** Prices that start later, and Aktionen that end by themselves. What was sold keeps its terms. */
function Plans({ plans, kind, months, onChange }: { plans: CatalogPlan[]; kind: CatalogKind; months: number; onChange: (p: CatalogPlan[]) => void }) {
  const [adding, setAdding] = useState(false)
  const [d, setD] = useState({ name: '', since: '', until: '', price: '', months: String(months) })
  const p = num(d.price)
  const ok = d.since > TODAY_ISO && (!d.until || d.until >= d.since) && d.price !== '' && Number.isFinite(p) && p >= 0
  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-medium">Geplant{!adding && <Button onClick={() => setAdding(true)}><Plus size={14} /> Preis oder Aktion</Button>}</div>
      {plans.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {plans.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 px-3 py-2"><span><span className="font-medium">{x.name || 'Neuer Preis'}</span> <span className="text-muted">ab {dmy(x.since)}{x.until ? ` bis ${dmy(x.until)}` : ''}</span></span><span className="flex items-center gap-3 tabular-nums">{eur(x.price)}<button onClick={() => onChange(plans.filter((y) => y.id !== x.id))} className="text-xs text-muted hover:text-bad">Entfernen</button></span></li>)}
        </ul>
      )}
      {plans.length === 0 && !adding && <p className="text-muted">Nichts geplant</p>}
      {adding && (
        <div className="mt-2 space-y-3 rounded-xl border border-line p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Gilt ab"><input type="date" aria-label="Gilt ab" min={TODAY_ISO} value={d.since} onChange={(e) => setD({ ...d, since: e.target.value })} className={`${field} w-full`} /></Field>
            <Field label="Endet am (nur Aktion)"><input type="date" aria-label="Endet am" min={d.since} value={d.until} onChange={(e) => setD({ ...d, until: e.target.value })} className={`${field} w-full`} /></Field>
            <Field label="Preis (€)"><input aria-label="Preis der Version" inputMode="decimal" value={d.price} onChange={(e) => setD({ ...d, price: e.target.value })} className={`${field} w-full`} /></Field>
            {kind === 'voucher' && <Field label="Gültig (Monate)"><input aria-label="Gültigkeit der Version" inputMode="numeric" value={d.months} onChange={(e) => setD({ ...d, months: e.target.value.replace(/\D/g, '') })} className={`${field} w-full`} /></Field>}
            {d.until && <Field label="Name der Aktion"><input aria-label="Name der Aktion" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={`${field} w-full`} /></Field>}
          </div>
          <div className="flex justify-end gap-2"><Button onClick={() => setAdding(false)}>Abbrechen</Button><Button variant="primary" disabled={!ok} onClick={() => { onChange([...plans, { id: `pl-${Date.now()}`, name: d.name.trim() || undefined, since: d.since, until: d.until || undefined, price: p, validityMonths: kind === 'voucher' ? Number(d.months) || undefined : undefined }]); setAdding(false) }}>Hinzufügen</Button></div>
        </div>
      )}
    </div>
  )
}
