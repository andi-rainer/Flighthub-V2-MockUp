import { useSyncExternalStore } from 'react'
import { AUSLAGE_ID, EARLIER_MINUTES, type CostCenter } from '../../data'
import type { CountryProfile } from '../../clubConfig'
import { TODAY_ISO as TODAY, type LogEntry } from '../../state'
import type { Ledger } from './ledger'
import { isUnpaid, openOfReceipt } from './status'

/** What one cost category contributed to a cost center. */
export interface Part { categoryId: string; name: string; type: 'Kosten' | 'Ertrag'; fixed: boolean; amount: number }
export interface CcResult { cc: CostCenter; income: number; cost: number; result: number; parts: Part[] }
/** Income and costs of one aircraft. Hours come from the Bordbuch. */
export interface AircraftResult { cc: CostCenter; reg: string; minutes: number; income: number; variable: number; fixed: number; cost: number }

const yearOfLine = (iso: string) => iso.slice(0, 4)

/** Any period, both days included (ISO). A bare year stands for the whole year. */
export interface Range { from: string; to: string }
export const rangeOf = (p: string | Range): Range => (typeof p === 'string' ? { from: `${p}-01-01`, to: `${p}-12-31` } : p)
const inside = (iso: string, r: Range) => iso >= r.from && iso <= r.to
const DAY = 86_400_000
const days = (from: string, to: string) => Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1)
const shift = (iso: string, n: number) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10)
const isoOf = (date: string) => date.split('.').reverse().join('-')

/** Minutes of an aircraft in a period: its flights, and for the time before them the yearly totals taken over, spread evenly over the days. */
export function minutesOf(entries: LogEntry[], reg: string, period: string | Range) {
  const r = rangeOf(period)
  let n = entries.filter((e) => e.aircraft === reg && inside(isoOf(e.date), r)).reduce((k, e) => k + e.minutes, 0)
  for (const [year, all] of Object.entries(EARLIER_MINUTES)) {
    if (!all[reg]) continue
    const first = entries.filter((e) => e.date.endsWith(year)).map((e) => isoOf(e.date)).sort()[0]
    const start = `${year}-01-01`, end = first ? shift(first, -1) : `${year}-12-31`
    const from = r.from > start ? r.from : start, to = r.to < end ? r.to : end
    if (from <= to) n += (all[reg] * days(from, to)) / days(start, end)
  }
  return Math.round(n)
}

/** One amount on a cost center and category, in the period in which it arose, with the way back to where it comes from. */
export interface Posting { date: string; text: string; costCenterId: string; categoryId: string; amount: number; lineId?: string; receiptId?: string; invoiceNo?: string; /** Income that came in as cash or by card. */ cash?: boolean }
/**
 * Income and costs when they arise (Ergebnis): a paid invoice counts on its own date, an unpaid one counts too, an invoice of the club with
 * the day it was written. Postings without money (Umlage, jumps and flights on Betriebskonten, corrections) are in. Not assigned yet: not in.
 */
export function postingsOf(ledger: Ledger): Posting[] {
  const out: Posting[] = []
  const payments = new Set(ledger.invoices.flatMap((i) => i.payments.map((p) => p.lineId)))
  for (const l of ledger.lines) {
    if (!ledger.done[l.id] || payments.has(l.id)) continue
    const own = ledger.receipts.filter((r) => r.lineId === l.id && !r.outgoing)
    const kind = ledger.accounts.find((a) => a.id === l.accountId)?.kind
    for (const c of ledger.codingOfLine(l)) out.push({ date: own.length === 1 ? own[0].date : l.date, text: l.bookingText ?? l.text, ...c, lineId: l.id, cash: l.amount > 0 && (kind === 'bar' || kind === 'dienst') })
  }
  for (const p of ledger.internal) for (const c of p.coding) out.push({ date: p.date, text: p.text, ...c, lineId: 'lineId' in p.source ? p.source.lineId : undefined })
  for (const r of ledger.receipts) if (isUnpaid(r, ledger)) for (const x of r.splits ?? []) if (x.costCenterId && x.categoryId) out.push({ date: r.date, text: `Offen: ${r.supplier}${r.number ? ` ${r.number}` : ''}`, costCenterId: x.costCenterId, categoryId: x.categoryId, amount: Math.round(openOfReceipt(r) * x.percent) / 100, receiptId: r.id })
  for (const i of ledger.invoices) for (const x of i.items) out.push({ date: i.date, text: `${i.no} ${i.customer}: ${x.text}`, costCenterId: x.costCenterId ?? 'cc-verein', categoryId: x.categoryId ?? 'e-ticket', amount: x.amount, invoiceNo: i.no, cash: i.payments.some((p) => p.how !== 'Überweisung') })
  return out
}

/** The result of a period per cost center. Works for any number of cost centers and aircraft. `open`: bookings that are not assigned yet. */
export function computeResults(ledger: Ledger, entries: LogEntry[], period: string | Range) {
  const range = rangeOf(period)
  const cats = new Map(ledger.categories.map((c) => [c.id, c]))
  const acc = new Map<string, Map<string, number>>()
  const open = ledger.lines.filter((l) => inside(l.date, range) && !ledger.done[l.id]).length
  const postings = postingsOf(ledger).filter((p) => inside(p.date, range))
  for (const c of postings) {
    const byCat = acc.get(c.costCenterId) ?? new Map<string, number>()
    byCat.set(c.categoryId, (byCat.get(c.categoryId) ?? 0) + c.amount)
    acc.set(c.costCenterId, byCat)
  }
  const rows: CcResult[] = ledger.costCenters.flatMap((cc) => {
    const byCat = acc.get(cc.id)
    if (!byCat && cc.archived) return []
    const parts: Part[] = [...(byCat ?? [])].flatMap(([id, amount]) => { const c = cats.get(id); return c ? [{ categoryId: id, name: c.name, type: c.type, fixed: !!c.fixed, amount }] : [] }).sort((a, b) => b.amount - a.amount)
    const income = parts.filter((p) => p.type === 'Ertrag').reduce((n, p) => n + p.amount, 0)
    const cost = parts.filter((p) => p.type === 'Kosten').reduce((n, p) => n + p.amount, 0)
    return [{ cc, income, cost, result: income - cost, parts }]
  })
  const aircraft: AircraftResult[] = rows.filter((r) => r.cc.kind === 'Flugzeug').map((r) => {
    const minutes = minutesOf(entries, r.cc.name, range)
    const costs = (fixed: boolean) => r.parts.filter((p) => p.type === 'Kosten' && p.fixed === fixed).reduce((n, p) => n + p.amount, 0)
    return { cc: r.cc, reg: r.cc.name, minutes, income: r.income, variable: costs(false), fixed: costs(true), cost: r.cost }
  })
  // The Umlage is income of one cost center and cost of another: in the club's totals it cancels out and is left out.
  const outside = (type: 'Kosten' | 'Ertrag') => rows.reduce((n, r) => n + r.parts.filter((p) => p.type === type && !cats.get(p.categoryId)?.internal).reduce((k, p) => k + p.amount, 0), 0)
  const income = outside('Ertrag')
  const cost = outside('Kosten')
  return { rows, aircraft, postings, income, cost, result: income - cost, open }
}

/** What an hour really costs: variable costs per hour and the fixed costs of the last 12 months, the latter on the planned hours of a year. */
export interface HourCost { variablePerHour: number; fixed: number; /** Average of the last three full years. */ usual: number; planned: number; perHour: number | null }
export function hourCost(ledger: Ledger, entries: LogEntry[], cc: CostCenter): HourCost {
  const range = { from: shift(TODAY, -364), to: TODAY }
  const cats = new Map(ledger.categories.map((c) => [c.id, c]))
  const costs = postingsOf(ledger).filter((p) => p.costCenterId === cc.id && inside(p.date, range) && cats.get(p.categoryId)?.type === 'Kosten')
  const sum = (fixed: boolean) => costs.filter((p) => !!cats.get(p.categoryId)?.fixed === fixed).reduce((n, p) => n + p.amount, 0)
  const hours = minutesOf(entries, cc.name, range) / 60
  const years = [1, 2, 3].map((k) => minutesOf(entries, cc.name, String(Number(TODAY.slice(0, 4)) - k)) / 60).filter((h) => h > 0)
  const usual = Math.round(years.length ? years.reduce((n, h) => n + h, 0) / years.length : hours)
  const planned = extras.planHours[cc.id] ?? usual
  const variablePerHour = hours > 0 ? sum(false) / hours : 0
  return { variablePerHour, fixed: sum(true), usual, planned, perHour: hours > 0 && planned > 0 ? variablePerHour + sum(true) / planned : null }
}

/** Turnover and result per tax area against the limits of the country profile, with a projection of the running year. */
export function taxReport(ledger: Ledger, entries: LogEntry[], country: CountryProfile, year: string) {
  const r = computeResults(ledger, entries, year)
  const areaOf = (id: string) => ledger.costCenters.find((c) => c.id === id)?.taxArea ?? country.taxAreas[0]
  const cats = new Map(ledger.categories.map((c) => [c.id, c]))
  const turnover = (areas: string[], cash: boolean) => r.postings.filter((p) => { const c = cats.get(p.categoryId); return c?.type === 'Ertrag' && !c.internal && areas.includes(areaOf(p.costCenterId)) && (!cash || p.cash) }).reduce((n, p) => n + p.amount, 0)
  const areas = country.taxAreas.map((name) => { const rows = r.rows.filter((x) => areaOf(x.cc.id) === name); return { name, centers: rows.map((x) => x.cc.name), turnover: turnover([name], false), result: rows.reduce((n, x) => n + x.result, 0) } })
  const part = TODAY.startsWith(year) ? days(`${year}-01-01`, TODAY) / 365 : 1
  const limits = country.limits.map((l) => {
    const now = turnover(l.areas, l.per === 'bar'), year1 = now / part
    const tone = now >= l.amount * 0.9 ? 'bad' as const : now >= l.amount * 0.7 || year1 >= l.amount ? 'warn' as const : 'ok' as const
    return { ...l, now, projected: year1, tone }
  })
  return { areas, limits, running: part < 1 }
}

/** The years that have bookings (on a money account or a charged flight moved to an open month), newest first; the running year is always there. */
export function resultYears(ledger: Ledger, current: string) {
  return [...new Set([current, ...ledger.lines.map((l) => yearOfLine(l.date)), ...ledger.internal.map((p) => yearOfLine(p.date))])].sort().reverse()
}

// ---------- Closing, budgets and audit (prototype state of the Zeiträume, Ergebnis and Kostenstellen pages) ----------

/** The last day of a month ("2026-10" → "2026-10-31"). */
export const monthEnd = (m: string) => { const [y, mo] = m.split('-').map(Number); return `${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}` }
/** What the books say an account holds at the end of a day (ISO): opening balance plus every line up to that day. */
export const balanceAt = (ledger: Ledger, accountId: string, iso: string) =>
  Math.round(((ledger.accounts.find((a) => a.id === accountId)?.opening ?? 0) + ledger.lines.filter((l) => l.accountId === accountId && l.date <= iso).reduce((n, l) => n + l.amount, 0)) * 100) / 100

/** A balance check of one money account at the end of a month: what the books say (Soll) against the statement or the count (Ist). */
export interface Recon { month: string; accountId: string; /** Ist minus Soll at the time of the check. */ diff: number; by: string; at: string; /** Kassa: counted notes and coins (value → pieces). */ counted?: Record<string, number> }
/** A sign-off of the Rechnungsprüfer for a year. */
export interface Audit { year: string; by: string; at: string; note?: string }
/** Planned income and costs of a cost center in a year. */
export interface Budget { income: number; cost: number }
/** How the costs of the general cost centers are shown on the others in the Auswertung. Nothing is booked. */
export type Sharing = 'aus' | 'stunden' | 'prozent'
interface Extras { budgets: Record<string, Record<string, Budget>>; recons: Recon[]; audits: Audit[]; merged: Record<string, string>; /** Planned flight hours of a year per aircraft cost center; none = the usual ones. */ planHours: Record<string, number>; sharing: Sharing; percent: Record<string, number> }

const seedBudgets: Record<string, Budget> = {
  'cc-oedza': { income: 0, cost: 21_000 }, 'cc-oekfr': { income: 0, cost: 13_000 }, 'cc-oeaxb': { income: 0, cost: 19_500 },
  'cc-sport': { income: 15_000, cost: 0 }, 'cc-tandem': { income: 22_000, cost: 0 }, 'cc-fcharter': { income: 8_000, cost: 0 },
  'cc-verein': { income: 18_000, cost: 1_500 }, 'cc-platz': { income: 0, cost: 2_000 },
}
let extras: Extras = {
  budgets: { '2025': seedBudgets, '2026': Object.fromEntries(Object.entries(seedBudgets).map(([k, b]) => [k, { income: Math.round(b.income * 1.08), cost: Math.round(b.cost * 1.05) }])) },
  // Every released month was checked against statement and count when it was released.
  recons: ['2026-07', '2026-08', '2026-09'].flatMap((m) => ['acc-bank', 'acc-kassa', 'acc-spar'].map((a) => ({ month: m, accountId: a, diff: 0, by: 'Eva Steiner', at: `${m.slice(0, 5)}${String(Number(m.slice(5)) + 1).padStart(2, '0')}-06` }))),
  audits: [{ year: '2025', by: 'Clara Wimmer', at: '2026-03-12', note: 'Stichproben Treibstoff und Wartung, ohne Beanstandung' }],
  merged: {}, planHours: {}, sharing: 'aus', percent: {},
}
const listeners = new Set<() => void>()
const emit = (next: Extras) => { extras = next; for (const l of listeners) l() }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

/** Prototype state shared by Zeiträume, Ergebnis and Kostenstellen: budgets, balance checks, audit sign-offs and merges. */
export function useExtras() {
  const x = useSyncExternalStore(subscribe, () => extras)
  return {
    ...x,
    budgetOf: (year: string, ccId: string): Budget | undefined => x.budgets[year]?.[ccId],
    setBudget: (year: string, ccId: string, b: Budget) => emit({ ...extras, budgets: { ...extras.budgets, [year]: { ...extras.budgets[year], [ccId]: b } } }),
    setBudgets: (year: string, all: Record<string, Budget>) => emit({ ...extras, budgets: { ...extras.budgets, [year]: all } }),
    setPlanHours: (ccId: string, hours: number | null) => { const { [ccId]: _gone, ...rest } = extras.planHours; emit({ ...extras, planHours: hours ? { ...rest, [ccId]: hours } : rest }) },
    setSharing: (sharing: Sharing) => emit({ ...extras, sharing }),
    setPercent: (ccId: string, n: number) => emit({ ...extras, percent: { ...extras.percent, [ccId]: n } }),
    reconOf: (month: string, accountId: string) => x.recons.find((r) => r.month === month && r.accountId === accountId),
    addRecon: (r: Recon) => emit({ ...extras, recons: [...extras.recons.filter((y) => !(y.month === r.month && y.accountId === r.accountId)), r] }),
    dropRecons: (month: string) => emit({ ...extras, recons: extras.recons.filter((y) => y.month !== month) }),
    addAudit: (a: Audit) => emit({ ...extras, audits: [...extras.audits, a] }),
    merge: (fromId: string, intoId: string) => emit({ ...extras, merged: { ...extras.merged, [fromId]: intoId } }),
  }
}

/** One line of the Einnahmen-Ausgaben-Rechnung. */
export interface ClosingRow { name: string; amount: number }
/**
 * The Einnahmen-Ausgaben-Rechnung of a year from the money accounts (§ 21 VerG): every line of a bank or cash account, grouped by its cost
 * category; what goes to Betriebskonten, vouchers or tickets is shown on its own; transfers between the club's accounts are left out.
 * Expenses that a member paid privately (Auslagen) moved no money of the club and are listed apart.
 */
export function computeClosing(ledger: Ledger, period: string | Range) {
  const range = rangeOf(period)
  const cats = new Map(ledger.categories.map((c) => [c.id, c.name]))
  const by = new Map<string, number>()
  const add = (k: string, n: number) => by.set(k, (by.get(k) ?? 0) + n)
  let passIn = 0, passOut = 0, openIn = 0, openOut = 0, openCount = 0, auslagen = 0
  let loans = 0
  for (const l of ledger.lines) {
    if (!inside(l.date, range)) continue
    const t = ledger.done[l.id]
    if (l.accountId === AUSLAGE_ID) { auslagen += -l.amount; continue }
    if (t?.kind === 'umbuchung') continue
    if (!t) { openCount++; if (l.amount > 0) openIn += l.amount; else openOut += -l.amount; continue }
    const sign = l.amount < 0 ? -1 : 1
    let coded = 0
    for (const c of ledger.codingOfLine(l)) { add(c.categoryId, sign * c.amount); coded += c.amount }
    const back = (t.kind === 'teilung' ? t.parts : [{ target: t, amount: Math.abs(l.amount) }]).filter((p) => p.target.kind === 'kredit').reduce((n, p) => n + p.amount, 0)
    loans += back
    const rest = Math.abs(l.amount) - coded - back
    if (rest > 0.004) { if (sign > 0) passIn += rest; else passOut += rest }
  }
  // A booking of a closed period that was coded wrongly: its correction moves the amount between the categories here.
  const type = new Map(ledger.categories.map((c) => [c.id, c.type]))
  for (const p of ledger.internal) if (p.source.kind === 'korrektur' && inside(p.date, range) && ledger.lines.find((l) => l.id === (p.source as { lineId: string }).lineId)?.accountId !== AUSLAGE_ID) for (const c of p.coding) add(c.categoryId, (type.get(c.categoryId) === 'Kosten' ? -1 : 1) * c.amount)
  const rows = [...by].map(([id, amount]) => ({ name: cats.get(id) ?? '?', amount })).filter((r) => Math.abs(r.amount) > 0.004)
  const income: ClosingRow[] = rows.filter((r) => r.amount > 0).sort((a, b) => b.amount - a.amount)
  const cost: ClosingRow[] = rows.filter((r) => r.amount < 0).map((r) => ({ ...r, amount: -r.amount })).sort((a, b) => b.amount - a.amount)
  if (passIn) income.push({ name: 'Einzahlungen auf Betriebskonten, Gutscheine und Tickets', amount: passIn })
  if (passOut) cost.push({ name: 'Auszahlungen von Betriebskonten, Gutscheinen und Tickets', amount: passOut })
  if (loans) cost.push({ name: 'Tilgung von Krediten', amount: loans })
  if (openIn) income.push({ name: `Noch nicht zugeordnet`, amount: openIn })
  if (openOut) cost.push({ name: `Noch nicht zugeordnet`, amount: openOut })
  const sum = (r: ClosingRow[]) => r.reduce((n, x) => n + x.amount, 0)
  const accounts = ledger.accounts.filter((a) => a.id !== AUSLAGE_ID).map((a) => ({ account: a, start: balanceAt(ledger, a.id, shift(range.from, -1)), end: balanceAt(ledger, a.id, range.to) }))
  return { income, cost, totalIn: sum(income), totalOut: sum(cost), accounts, openCount, auslagen }
}
