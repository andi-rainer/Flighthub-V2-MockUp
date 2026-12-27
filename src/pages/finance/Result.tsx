import clsx from 'clsx'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { priceOf } from '../../kinds'
import { EARLIER_SEATS, eur } from '../../data'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Badge, Card, Drawer, field, Segmented, Stat, usePaging } from '../../ui'
import { dmy } from '../manifest/data'
import { fuelStats, perLiter } from './parts'
import { computeClosing, computeResults, hourCost, minutesOf, monthEnd, resultYears, taxReport, useExtras, type Budget, type CcResult, type Posting, type Range } from './results'

const TH = 'px-3 py-2 text-right font-medium'
type Unit = 'monat' | 'quartal' | 'jahr' | 'frei'
type Sight = 'ergebnis' | 'geldfluss'
const hours = (minutes: number) => (minutes / 60).toLocaleString('de-AT', { maximumFractionDigits: 1 })
const yearBack = (r: Range): Range => ({ from: `${Number(r.from.slice(0, 4)) - 1}${r.from.slice(4)}`, to: r.to.slice(5) === '02-29' ? `${Number(r.to.slice(0, 4)) - 1}-02-28` : `${Number(r.to.slice(0, 4)) - 1}${r.to.slice(4)}` })

/**
 * What a period brought in and cost, in two views: "Ergebnis" counts income and costs when they arise and shows them per cost center with
 * the real price of an hour; "Geldfluss" is the money that moved. Every amount opens the postings behind it. Period and view live in the
 * address, so a booking opened from here leads back to the same figures.
 */
export default function Result({ onOpenLines }: { onOpenLines: () => void }) {
  const { ledger, can, country, entries } = useApp()
  const current = TODAY_ISO.slice(0, 4)
  const years = resultYears(ledger, current)
  const [params, setParams] = useSearchParams()
  const set = (p: Record<string, string>) => setParams((old) => { const n = new URLSearchParams(old); for (const [k, v] of Object.entries(p)) n.set(k, v); return n }, { replace: true })
  const unit = (params.get('zeitraum') as Unit) || 'jahr'
  const sight = (params.get('sicht') as Sight) || 'ergebnis'
  const year = params.get('jahr') ?? current
  const month = params.get('monat') ?? TODAY_ISO.slice(5, 7)
  const quarter = params.get('quartal') ?? String(Math.ceil(Number(TODAY_ISO.slice(5, 7)) / 3))
  const range: Range = unit === 'frei' ? { from: params.get('von') ?? `${current}-01-01`, to: params.get('bis') ?? TODAY_ISO }
    : unit === 'monat' ? { from: `${year}-${month}-01`, to: monthEnd(`${year}-${month}`) }
    : unit === 'quartal' ? { from: `${year}-${String(Number(quarter) * 3 - 2).padStart(2, '0')}-01`, to: monthEnd(`${year}-${String(Number(quarter) * 3).padStart(2, '0')}`) }
    : { from: `${year}-01-01`, to: `${year}-12-31` }
  const open = ledger.lines.filter((l) => l.date >= range.from && l.date <= range.to && !ledger.done[l.id]).length
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Segmented<Sight> value={sight} onChange={(v) => set({ sicht: v })} options={[{ value: 'ergebnis', label: 'Ergebnis' }, { value: 'geldfluss', label: 'Geldfluss' }]} />
        <Segmented<Unit> value={unit} onChange={(v) => set({ zeitraum: v })} options={[{ value: 'monat', label: 'Monat' }, { value: 'quartal', label: 'Quartal' }, { value: 'jahr', label: 'Jahr' }, { value: 'frei', label: 'Zeitraum' }]} />
        {unit === 'monat' && <select aria-label="Monat" value={month} onChange={(e) => set({ monat: e.target.value })} className={field}>{Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((m) => <option key={m} value={m}>{new Date(2026, Number(m) - 1, 1).toLocaleDateString('de-AT', { month: 'long' })}</option>)}</select>}
        {unit === 'quartal' && <select aria-label="Quartal" value={quarter} onChange={(e) => set({ quartal: e.target.value })} className={field}>{['1', '2', '3', '4'].map((q) => <option key={q} value={q}>{q}. Quartal</option>)}</select>}
        {unit !== 'frei' && <select aria-label="Jahr" value={year} onChange={(e) => set({ jahr: e.target.value })} className={field}>{years.map((y) => <option key={y}>{y}</option>)}</select>}
        {unit === 'frei' && <><input type="date" aria-label="Von" value={range.from} max={range.to} onChange={(e) => e.target.value && set({ von: e.target.value })} className={field} /><input type="date" aria-label="Bis" value={range.to} min={range.from} onChange={(e) => e.target.value && set({ bis: e.target.value })} className={field} /></>}
        {open > 0 && <button onClick={onOpenLines} className="ml-auto rounded-full bg-warn-soft px-3 py-1 text-sm font-medium text-amber-900 hover:underline">{open} Buchungen noch nicht zugeordnet, sie fehlen hier</button>}
      </div>
      {sight === 'ergebnis' ? <Earned range={range} full={unit === 'jahr' ? year : null} /> : <Cashflow range={range} />}
      {sight === 'ergebnis' && unit === 'jahr' && can('billing.view.all') && <Tax {...taxReport(ledger, entries, country, year)} />}
    </div>
  )
}

/** Money that came in and went out, per cost category. */
function Cashflow({ range }: { range: Range }) {
  const { ledger } = useApp()
  const c = computeClosing(ledger, range), p = computeClosing(ledger, yearBack(range))
  const start = c.accounts.reduce((n, a) => n + a.start, 0), end = c.accounts.reduce((n, a) => n + a.end, 0)
  const block = (title: string, rows: typeof c.income, before: typeof c.income, total: number) => (
    <Card className="self-start overflow-hidden">
      <div className="flex justify-between border-b border-line px-4 py-2 font-semibold"><span>{title}</span><span className="tabular-nums">{eur(total)}</span></div>
      <table className="w-full text-sm tabular-nums"><tbody className="divide-y divide-line">
        {rows.map((r) => <tr key={r.name}><td className="px-4 py-2">{r.name}</td><td className="px-3 py-2 text-right">{eur(r.amount)}</td><td className="px-4 py-2 text-right text-xs text-muted">Vorjahr {eur(before.find((x) => x.name === r.name)?.amount ?? 0)}</td></tr>)}
        {rows.length === 0 && <tr><td className="p-4 text-muted">Nichts in diesem Zeitraum.</td></tr>}
      </tbody></table>
    </Card>
  )
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat compact label="Einnahmen" value={eur(c.totalIn)} hint={`Vorjahr ${eur(p.totalIn)}`} />
        <Stat compact label="Ausgaben" value={eur(c.totalOut)} hint={`Vorjahr ${eur(p.totalOut)}`} />
        <Stat compact label={c.totalIn >= c.totalOut ? 'Überschuss' : 'Fehlbetrag'} value={eur(c.totalIn - c.totalOut)} tone={c.totalIn >= c.totalOut ? 'ok' : 'bad'} />
        <Stat compact label="Geldbestand" value={eur(end)} hint={`am Anfang ${eur(start)}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{block('Einnahmen', c.income, p.income, c.totalIn)}{block('Ausgaben', c.cost, p.cost, c.totalOut)}</div>
    </>
  )
}

type Pick = { title: string; rows: Posting[] }
function Earned({ range, full }: { range: Range; full: string | null }) {
  const { ledger, entries, kinds, can, modules } = useApp()
  const { guarded } = useSession()
  const x = useExtras()
  const [openId, setOpenId] = useState<string | null>(null)
  const [pick, setPick] = useState<Pick | null>(null)
  const r = computeResults(ledger, entries, range), prev = computeResults(ledger, entries, yearBack(range))
  const prevOf = (id: string) => prev.rows.find((y) => y.cc.id === id)
  const budget = (id: string) => (full ? x.budgetOf(full, id) : undefined)
  const plan = ledger.costCenters.flatMap((c) => budget(c.id) ?? [])
  const planResult = plan.length ? plan.reduce((n, b) => n + b.income - b.cost, 0) : null
  const fuel = fuelStats(ledger.receipts.filter((y) => y.date >= range.from && y.date <= range.to))
  const groups = (['Sparte', 'Allgemein'] as const).map((kind) => ({ kind, rows: r.rows.filter((y) => y.cc.kind === kind) })).filter((g) => g.rows.length > 0)
  const open = (cc: string, name: string, filter: (p: Posting) => boolean) => setPick({ title: name, rows: r.postings.filter((p) => p.costCenterId === cc && filter(p)).sort((a, b) => b.date.localeCompare(a.date)) })
  const type = new Map(ledger.categories.map((c) => [c.id, c.type]))
  const priceRange = (reg: string) => {
    const rates = kinds.filter((k) => k.active && !k.archived).flatMap((k) => { const p = priceOf(k, reg); return p === undefined ? [] : [p * 60] })
    return rates.length ? { min: Math.min(...rates), max: Math.max(...rates) } : null
  }
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat compact label="Erträge" value={eur(r.income)} hint={`Vorjahr ${eur(prev.income)}`} />
        <Stat compact label="Kosten" value={eur(r.cost)} hint={`Vorjahr ${eur(prev.cost)}`} />
        <Stat compact label="Ergebnis" value={eur(r.result)} tone={r.result >= 0 ? 'ok' : 'bad'} hint={[planResult !== null && `Plan ${eur(planResult)}`, `Vorjahr ${eur(prev.result)}`].filter(Boolean).join(' · ')} />
        {fuel && <Stat compact label="Ø Treibstoffpreis" value={perLiter(fuel.avg)} hint={`${Math.round(fuel.liters)} L`} />}
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-4 py-2 font-semibold">Flugzeuge</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[60rem] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2 font-medium">Flugzeug</th><th className={TH}>Flugstunden</th><th className={TH}>Erträge</th><th className={TH}>Kosten</th>{full && <th className={TH}>Plan</th>}<th className={`${TH} border-l border-line`}>variabel je Std.</th><th className={TH}>Fixkosten / Jahr</th><th className={TH}>geplante Std. / Jahr</th><th className={TH}>Kosten je Std.</th><th className={`${TH} pr-4`}>Preis je Std.</th></tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {r.aircraft.map((a) => {
                const price = priceRange(a.reg), h = hourCost(ledger, entries, a.cc)
                const low = h.perHour !== null && price !== null && price.min < h.perHour
                return (
                  <tr key={a.cc.id}>
                    <td className="px-4 py-2 font-medium">{a.reg}</td>
                    <td className="px-3 py-2 text-right">{a.minutes ? hours(a.minutes) : '–'}</td>
                    <td className="px-3 py-2 text-right"><Amount value={a.income} onClick={() => open(a.cc.id, `${a.reg}: Erträge`, (p) => type.get(p.categoryId) === 'Ertrag')} /></td>
                    <td className="px-3 py-2 text-right"><Amount value={a.cost} onClick={() => open(a.cc.id, `${a.reg}: Kosten`, (p) => type.get(p.categoryId) === 'Kosten')} /><div className="text-xs text-muted">Vorjahr {eur(prevOf(a.cc.id)?.cost ?? 0)}</div></td>
                    {full && <td className="px-3 py-2 text-right"><PlanBar ist={a.cost} plan={budget(a.cc.id)?.cost} cost /></td>}
                    <td className="border-l border-line px-3 py-2 text-right">{h.perHour === null ? '–' : eur(h.variablePerHour)}</td>
                    <td className="px-3 py-2 text-right">{eur(h.fixed)}</td>
                    <td className="px-3 py-2 text-right">
                      <input key={h.planned} defaultValue={h.planned} disabled={!can('billing.cost_centers.manage')} inputMode="numeric" aria-label={`Geplante Flugstunden ${a.reg}`} title={`Durchschnitt der letzten Jahre: ${h.usual}`}
                        onBlur={(e) => { const n = Math.round(Number(e.target.value)); if (n !== h.planned) guarded('billing.cost_centers.manage', () => x.setPlanHours(a.cc.id, n > 0 && n !== h.usual ? n : null)) }} className={`${field} h-8 w-20 text-right`} />
                    </td>
                    <td className="px-3 py-2 text-right font-semibold">{h.perHour === null ? '–' : eur(h.perHour)}</td>
                    <td className="px-3 py-2 pr-4 text-right">{price ? <>{price.min === price.max ? eur(price.min) : `${eur(price.min)} bis ${eur(price.max)}`}{low && <div><Badge tone="warn">deckt die Kosten nicht</Badge></div>}</> : '–'}</td>
                  </tr>
                )
              })}
              {r.aircraft.length === 0 && <tr><td colSpan={10} className="p-6 text-center text-muted">Keine Flugzeug-Kostenstelle.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-4 py-2 font-semibold">Sparten und Allgemein</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2 font-medium">Kostenstelle</th><th className={TH}>Erträge</th><th className={TH}>Kosten</th><th className={TH}>Ergebnis</th>{full && <th className={TH}>Plan</th>}<th className={`${TH} pr-4`}>Vorjahr</th></tr>
            </thead>
            <tbody className="tabular-nums">
              {groups.map((g) => (
                <Fragment key={g.kind}>
                  <tr className="bg-slate-50/60"><td colSpan={6} className="px-4 py-1 text-xs font-medium uppercase tracking-wide text-muted">{g.kind === 'Sparte' ? 'Sparten' : 'Allgemein'}</td></tr>
                  {g.rows.map((y) => <CostCenterRow key={y.cc.id} row={y} full={!!full} plan={budget(y.cc.id)} prev={prevOf(y.cc.id)?.result ?? 0} open={openId === y.cc.id} onToggle={() => setOpenId(openId === y.cc.id ? null : y.cc.id)} onPart={(id, name) => open(y.cc.id, `${y.cc.name}: ${name}`, (p) => p.categoryId === id)} />)}
                </Fragment>
              ))}
              <tr className="border-t-2 border-line font-semibold">
                <td className="px-4 py-2">Gesamt, mit Flugzeugen</td>
                <td className="px-3 py-2 text-right">{eur(r.income)}</td>
                <td className="px-3 py-2 text-right">{eur(r.cost)}</td>
                <td className={clsx('px-3 py-2 text-right', r.result >= 0 ? 'text-ok' : 'text-bad')}>{eur(r.result)}</td>
                {full && <td className="px-3 py-2 text-right">{planResult === null ? '–' : eur(planResult)}</td>}
                <td className="px-3 py-2 pr-4 text-right">{eur(prev.result)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {modules.skydive && modules.tandem && modules.sport && <Seats range={range} rows={r.rows} />}
      <Shared rows={r.rows} minutes={Object.fromEntries(r.aircraft.map((a) => [a.cc.id, a.minutes]))} />
      {pick && <Postings {...pick} onClose={() => setPick(null)} />}
    </>
  )
}

const Amount = ({ value, onClick }: { value: number; onClick: () => void }) => (Math.abs(value) < 0.005 ? <span>{eur(0)}</span> : <button onClick={onClick} className="hover:text-brand hover:underline">{eur(value)}</button>)

/** The postings behind a figure, each with the way to its booking or invoice. */
function Postings({ title, rows, onClose }: Pick & { onClose: () => void }) {
  const { ledger } = useApp()
  const paging = usePaging(rows, title)
  const back = { from: { label: 'Auswertung', to: `/finanzen${window.location.hash.split('/finanzen')[1] ?? '?tab=ergebnis'}` } }
  return (
    <Drawer open title={title} onClose={onClose}>
      <div className="overflow-hidden rounded-xl border border-line text-sm">
        <div className="divide-y divide-line">
          {paging.rows.map((p, i) => {
            const to = p.receiptId ? `/finanzen?tab=rechnungen&beleg=${p.receiptId}` : p.invoiceNo ? `/finanzen?tab=ausgang&nr=${p.invoiceNo}` : p.lineId ? `/finanzen?tab=bank&line=${p.lineId}` : undefined
            const inner = <><span className="w-20 shrink-0 tabular-nums text-muted">{dmy(p.date)}</span><span className="min-w-0 flex-1"><span className="block truncate">{p.text}</span><span className="text-xs text-muted">{ledger.categories.find((c) => c.id === p.categoryId)?.name}{p.lineId && ledger.numbers[p.lineId] ? ` · ${ledger.numbers[p.lineId]}` : ''}</span></span><span className="tabular-nums">{eur(p.amount)}</span></>
            return to ? <Link key={i} to={to} state={back} className="flex gap-3 px-3 py-2 hover:bg-slate-50">{inner}</Link> : <div key={i} className="flex gap-3 px-3 py-2">{inner}</div>
          })}
        </div>
        {paging.bar}
        <div className="flex justify-between border-t border-line bg-slate-50 px-3 py-2 font-medium"><span>{rows.length} Buchungen</span><span className="tabular-nums">{eur(rows.reduce((n, p) => n + p.amount, 0))}</span></div>
      </div>
    </Drawer>
  )
}

/** The jump operation by Tandem and Sport: the flight costs go to both by the seats they used. Nothing is booked. */
function Seats({ range, rows }: { range: Range; rows: CcResult[] }) {
  const { ledger, entries, loads, days } = useApp()
  const inRange = new Set(days.filter((d) => d.date >= range.from && d.date <= range.to).map((d) => d.id))
  const on = loads.filter((l) => l.status === 'gelandet' && inRange.has(l.dayId)).flatMap((l) => l.jumpers.filter((j) => !j.noShow))
  // A guest jumps with a master: two seats.
  const seats = { tandem: on.filter((j) => j.kind === 'tandem').length * 2, sport: on.filter((j) => j.kind === 'sport').length }
  // Earlier seats are only known for whole years.
  for (const [y, e] of Object.entries(EARLIER_SEATS)) if (range.from <= `${y}-01-01` && range.to >= `${y}-12-31`) { seats.tandem += e.tandem; seats.sport += e.sport }
  const all = seats.tandem + seats.sport
  if (!all) return null
  // Hours of the jump aircraft in the period, as far as they were jump flights.
  const cost = ledger.costCenters.filter((c) => c.kind === 'Flugzeug').reduce((n, cc) => {
    const own = entries.filter((e) => e.aircraft === cc.name), jump = own.filter((e) => e.kind === 'Sprungbetrieb')
    const sum = (l: typeof own) => l.reduce((k, e) => k + e.minutes, 0)
    return jump.length ? n + (minutesOf(entries, cc.name, range) / 60) * (sum(jump) / sum(own)) * (hourCost(ledger, entries, cc).perHour ?? 0) : n
  }, 0)
  const income = (id: string) => rows.find((r) => r.cc.id === id)?.income ?? 0
  const list = [{ name: 'Tandem', seats: seats.tandem, income: income('cc-tandem') }, { name: 'Sport', seats: seats.sport, income: income('cc-sport') }]
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line px-4 py-2 font-semibold">Sprungbetrieb nach belegten Plätzen</div>
      <table className="w-full text-sm tabular-nums">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-2 font-medium">Art</th><th className={TH}>Plätze</th><th className={TH}>Anteil</th><th className={TH}>Erträge</th><th className={TH}>Flugkosten</th><th className={`${TH} pr-4`}>Bleibt</th></tr></thead>
        <tbody className="divide-y divide-line">{list.map((x) => { const part = (cost * x.seats) / all; return <tr key={x.name}><td className="px-4 py-2">{x.name}</td><td className="px-3 py-2 text-right">{x.seats}</td><td className="px-3 py-2 text-right">{Math.round((x.seats / all) * 100)} %</td><td className="px-3 py-2 text-right">{eur(x.income)}</td><td className="px-3 py-2 text-right">{eur(part)}</td><td className={clsx('px-3 py-2 pr-4 text-right font-medium', x.income - part < 0 ? 'text-bad' : 'text-ok')}>{eur(x.income - part)}</td></tr> })}</tbody>
      </table>
    </Card>
  )
}

/** The costs of the general cost centers spread over aircraft and Sparten, only in this view. */
function Shared({ rows, minutes }: { rows: CcResult[]; minutes: Record<string, number> }) {
  const x = useExtras()
  const shared = rows.filter((r) => r.cc.kind === 'Allgemein').reduce((n, r) => n - r.result, 0)
  const targets = rows.filter((r) => (x.sharing === 'stunden' ? r.cc.kind === 'Flugzeug' : r.cc.kind !== 'Allgemein') && !r.cc.archived)
  const all = Object.values(minutes).reduce((n, m) => n + m, 0)
  const percent = (id: string) => (x.sharing === 'stunden' ? (all ? ((minutes[id] ?? 0) / all) * 100 : 0) : x.percent[id] ?? 0)
  const given = targets.reduce((n, r) => n + percent(r.cc.id), 0)
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2">
        <span className="font-semibold">Gemeinsame Kosten verteilen</span>
        <Segmented value={x.sharing} onChange={x.setSharing} options={[{ value: 'aus', label: 'Nicht' }, { value: 'stunden', label: 'Nach Flugstunden' }, { value: 'prozent', label: 'Nach Prozent' }]} />
      </div>
      {x.sharing !== 'aus' && (
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-2 font-medium">Kostenstelle</th><th className={TH}>Ergebnis</th><th className={TH}>Anteil</th><th className={TH}>Gemeinsame Kosten</th><th className={`${TH} pr-4`}>Ergebnis danach</th></tr></thead>
          <tbody className="divide-y divide-line">
            {targets.map((r) => { const part = (shared * percent(r.cc.id)) / 100; return (
              <tr key={r.cc.id}>
                <td className="px-4 py-2">{r.cc.name}</td><td className="px-3 py-2 text-right">{eur(r.result)}</td>
                <td className="px-3 py-2 text-right">{x.sharing === 'prozent' ? <span className="inline-flex items-center gap-1"><input aria-label={`Anteil ${r.cc.name}`} inputMode="decimal" defaultValue={x.percent[r.cc.id] ?? ''} placeholder="0" onBlur={(e) => x.setPercent(r.cc.id, Math.max(0, Number(e.target.value.replace(',', '.')) || 0))} className={`${field} h-8 w-16 text-right`} />%</span> : `${percent(r.cc.id).toLocaleString('de-AT', { maximumFractionDigits: 1 })} %`}</td>
                <td className="px-3 py-2 text-right">{eur(-part)}</td><td className={clsx('px-3 py-2 pr-4 text-right font-medium', r.result - part >= 0 ? 'text-ok' : 'text-bad')}>{eur(r.result - part)}</td>
              </tr>
            ) })}
            <tr className="font-medium"><td className="px-4 py-2">Verteilt</td><td /><td className={clsx('px-3 py-2 text-right', Math.abs(given - 100) > 0.5 && 'text-warn')}>{given.toLocaleString('de-AT', { maximumFractionDigits: 1 })} %</td><td className="px-3 py-2 text-right">{eur(-(shared * given) / 100)}</td><td className="px-3 py-2 pr-4 text-right text-xs font-normal text-muted">von {eur(-shared)}</td></tr>
          </tbody>
        </table>
      )}
    </Card>
  )
}

/** Turnover per tax area against the statutory limits, with a warning before one is reached. */
function Tax({ areas, limits, running }: ReturnType<typeof taxReport>) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line px-4 py-2 font-semibold">Steuerbereiche</div>
      <div className="grid lg:grid-cols-2">
        <table className="w-full self-start text-sm tabular-nums">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-2 font-medium">Bereich</th><th className={TH}>Umsatz</th><th className={TH}>Ergebnis</th></tr></thead>
          <tbody className="divide-y divide-line">{areas.map((a) => <tr key={a.name}><td className="px-4 py-2">{a.name}<span className="block text-xs text-muted">{a.centers.join(', ') || 'keine Kostenstelle'}</span></td><td className="px-3 py-2 text-right">{eur(a.turnover)}</td><td className={clsx('px-3 py-2 text-right', a.result < 0 && 'text-bad')}>{eur(a.result)}</td></tr>)}</tbody>
        </table>
        <div className="divide-y divide-line border-line text-sm lg:border-l">
          {limits.map((l) => (
            <div key={l.id} className="px-4 py-2.5">
              <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{l.name}</span><span className="tabular-nums">{eur(l.now)} <span className="text-muted">von {eur(l.amount)}</span></span></div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={clsx('h-full', l.tone === 'bad' ? 'bg-bad' : l.tone === 'warn' ? 'bg-warn' : 'bg-ok')} style={{ width: `${Math.min(100, Math.max(0, (l.now / l.amount) * 100))}%` }} /></div>
              <div className="mt-1 flex justify-between gap-3 text-xs text-muted"><span>{running && `bis Jahresende etwa ${eur(l.projected)}`}</span>{l.tone !== 'ok' && <span className={l.tone === 'bad' ? 'font-medium text-bad' : 'font-medium text-amber-900'}>{l.now >= l.amount ? 'Grenze erreicht' : 'Grenze nah'}: Steuerberatung einbeziehen</span>}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

/** Ist against plan as a small bar; over plan (costs) or under plan (income) shows red. */
function PlanBar({ ist, plan, cost, label }: { ist: number; plan?: number; cost?: boolean; label?: string }) {
  if (!plan) return <span className="text-muted">–</span>
  const share = ist / plan
  const bad = cost ? share > 1 : false
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <span className="text-xs">{label && <span className="text-muted">{label} </span>}{eur(plan)}</span>
      <span className="block h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><span className={clsx('block h-full', bad ? 'bg-bad' : 'bg-brand')} style={{ width: `${Math.min(100, Math.round(share * 100))}%` }} /></span>
    </span>
  )
}

function CostCenterRow({ row: x, plan, full, prev, open, onToggle, onPart }: { row: CcResult; plan?: Budget; full: boolean; prev: number; open: boolean; onToggle: () => void; onPart: (categoryId: string, name: string) => void }) {
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-t border-line hover:bg-slate-50">
        <td className="px-4 py-2 font-medium"><span className="inline-flex items-center gap-1.5">{open ? <ChevronDown size={14} className="text-muted" /> : <ChevronRight size={14} className="text-muted" />}{x.cc.name}</span></td>
        <td className="px-3 py-2 text-right">{eur(x.income)}</td>
        <td className="px-3 py-2 text-right">{eur(x.cost)}</td>
        <td className={clsx('px-3 py-2 text-right font-semibold', x.result >= 0 ? 'text-ok' : 'text-bad')}>{eur(x.result)}</td>
        {full && <td className="px-3 py-2 text-right">{plan ? <PlanBar ist={plan.cost && !plan.income ? x.cost : x.income} plan={plan.cost && !plan.income ? plan.cost : plan.income} cost={!!plan.cost && !plan.income} label={plan.cost && !plan.income ? 'Kosten' : 'Erträge'} /> : <span className="text-muted">–</span>}</td>}
        <td className="px-3 py-2 pr-4 text-right text-muted">{eur(prev)}</td>
      </tr>
      {open && x.parts.map((p) => (
        <tr key={p.categoryId} className="text-xs text-muted">
          <td className="py-1 pl-11 pr-3"><button onClick={() => onPart(p.categoryId, p.name)} className="hover:text-brand hover:underline">{p.name}</button></td>
          <td className="px-3 py-1 text-right">{p.type === 'Ertrag' ? eur(p.amount) : ''}</td>
          <td className="px-3 py-1 text-right">{p.type === 'Kosten' ? eur(p.amount) : ''}</td>
          <td colSpan={3} className="px-3 py-1 pr-4" />
        </tr>
      ))}
      {open && x.parts.length === 0 && <tr className="text-xs text-muted"><td colSpan={6} className="py-1 pl-11">Keine Buchungen in diesem Zeitraum.</td></tr>}
    </>
  )
}
