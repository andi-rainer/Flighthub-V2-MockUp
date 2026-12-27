import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { eur } from '../../data'
import { addVersion, nextAfter, priceOf, TODAY, type OperationKind } from '../../kinds'
import { areaOn } from '../../modules'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Button, Drawer, Field, field, Row, Section, Switch } from '../../ui'
import { hourCost } from '../finance/results'
import { dec, dmy, useAircraft } from './parts'

const perm = 'billing.aircraft_rates.manage'

/** What the aircraft costs per hour, from the books, next to its price per flight minute in every operation kind. */
export default function Costs({ id }: { id: string }) {
  const { ac } = useAircraft(id)
  const { kinds, modules, ledger, entries, can } = useApp()
  const [open, setOpen] = useState<OperationKind | null>(null)
  const center = ledger.costCenters.find((c) => c.kind === 'Flugzeug' && c.name === ac.reg)
  const h = center && hourCost(ledger, entries, center)
  const cover = h?.perHour
  // The jump operation only exists for jump aircraft.
  const list = kinds.filter((k) => !k.archived && areaOn(modules, k.area) && (!k.manifest || ac.uses.includes('Sprung')))
  return (
    <div className="space-y-4">
      <Section title="Kosten">
        <Row label="Tatsächliche Kosten je Flugstunde" hint={h && cover ? `${eur(h.variablePerHour)} variabel, ${eur(h.fixed)} Fixkosten auf ${h.planned} geplante Stunden im Jahr` : undefined}><span className="text-lg font-semibold tabular-nums">{cover ? eur(cover) : '–'}</span></Row>
      </Section>
      <Section title="Preise je Flugminute">
        {list.map((k) => {
          const price = priceOf(k, ac.reg), next = nextAfter(k.prices[ac.reg], TODAY)
          const hour = price === undefined ? undefined : price * 60
          return (
            <Row key={k.id} label={k.name} onClick={can(perm) ? () => setOpen(k) : undefined} hint={next && `ab ${dmy(next.since)}: ${next.price === null ? 'nicht möglich' : eur(next.price)}`}>
              {price === undefined ? <span className="text-muted">nicht möglich</span> : (
                <span className="text-right tabular-nums"><b className="font-semibold">{eur(price)}</b><span className="block text-xs text-muted">{eur(hour!)} je Stunde{cover ? <span className={hour! < cover ? 'text-warn' : undefined}> · {hour! < cover ? `${eur(cover - hour!)} unter den Kosten` : 'deckt die Kosten'}</span> : null}</span></span>
              )}
              {can(perm) && <ChevronRight size={16} className="text-muted" />}
            </Row>
          )
        })}
        <div className="px-5 py-3 text-sm"><Link to="/verein?tab=betriebsarten" className="font-medium text-brand hover:underline">Betriebsarten und Verbuchung</Link></div>
      </Section>
      {open && <PriceDrawer key={open.id} kind={open} reg={ac.reg} onClose={() => setOpen(null)} />}
    </div>
  )
}

function PriceDrawer({ kind: k, reg, onClose }: { kind: OperationKind; reg: string; onClose: () => void }) {
  const { kinds, setKinds } = useApp()
  const { guarded } = useSession()
  const now = priceOf(k, reg)
  const versions = [...(k.prices[reg] ?? [])].sort((a, b) => b.since.localeCompare(a.since))
  const [possible, setPossible] = useState(true)
  const [price, setPrice] = useState(now === undefined ? '' : String(now).replace('.', ','))
  const [since, setSince] = useState(TODAY)
  const n = Math.round(dec(price) * 1000) / 1000
  const value = possible ? n : null
  const ok = since >= TODAY && (possible ? price.trim() !== '' && Number.isFinite(n) && n >= 0 : now !== undefined) && (value ?? undefined) !== now
  const put = (list: OperationKind['prices'][string]) => guarded(perm, () => setKinds(kinds.map((x) => (x.id === k.id ? { ...x, prices: { ...x.prices, [reg]: list } } : x))))
  return (
    <Drawer open title={`${k.name} · ${reg}`} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!ok} onClick={() => { put(addVersion(k.prices[reg], { since, price: value })); onClose() }}>Speichern</Button></div>}>
      <div className="space-y-5 text-sm">
        <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5"><span className="font-medium">Mit diesem Flugzeug möglich</span><Switch checked={possible} onChange={setPossible} label="Mit diesem Flugzeug möglich" /></div>
        {possible && <Field label="Preis je Flugminute"><div className="flex items-center gap-2"><input autoFocus aria-label="Preis je Flugminute" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={`${field} w-28 text-right tabular-nums`} /><span className="text-muted">€{Number.isFinite(n) && price.trim() !== '' && ` · ${eur(n * 60)} je Stunde`}</span></div></Field>}
        <Field label="Gilt ab"><input type="date" aria-label="Gilt ab" min={TODAY} value={since} onChange={(e) => setSince(e.target.value)} className={`${field} w-44`} /></Field>
        {versions.length > 0 && (
          <div>
            <div className="mb-1 font-medium">Versionen</div>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {versions.map((v) => <li key={v.since} className="flex min-h-11 items-center justify-between gap-3 px-3 py-1.5"><span>ab {dmy(v.since)}</span><span className="flex items-center gap-3 tabular-nums">{v.price === null ? 'nicht möglich' : eur(v.price)}{v.since > TODAY && <button onClick={() => { put(versions.filter((x) => x !== v)); onClose() }} className="text-brand">Zurückziehen</button>}</span></li>)}
            </ul>
          </div>
        )}
      </div>
    </Drawer>
  )
}
