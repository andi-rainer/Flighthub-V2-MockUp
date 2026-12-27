import { useSyncExternalStore } from 'react'
import { members, type Member } from '../../data'
import { TODAY_ISO } from '../../state'
import { openAmount, fullName, type Ticket, type Voucher } from '../tickets/data'
import { feeIsOpen, type Fee } from '../members/data'
import type { Ledger } from './ledger'
import { memberIban } from './memberDocs'
import { outOpen, outTotal } from './outgoing'
import { isUnpaid, openOfReceipt } from './status'

/** Money that is owed to the club (`in`) or by the club (`out`), from every place where it arises. */
export type OpenKind = 'konto' | 'beitrag' | 'rechnung' | 'gast' | 'lieferant' | 'auszahlung'
export const OPEN_KIND: Record<OpenKind, string> = { konto: 'Betriebskonto', beitrag: 'Beitrag', rechnung: 'Rechnung', gast: 'Ticket / Gutschein', lieferant: 'Eingangsrechnung', auszahlung: 'Auszahlung' }
export interface OpenItem {
  id: string; dir: 'in' | 'out'; kind: OpenKind; who: string; what: string
  /** Still open, always positive. */ amount: number; /** Before partial payments. */ total: number
  /** ISO; without one it is not due yet. */ due?: string; to: string; ref?: string; iban?: string; disputed?: string
}

export const PAY_DAYS = 14
const cent = (n: number) => Math.round(n * 100) / 100
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
export const overdueDays = (due?: string) => (due ? Math.round((Date.parse(TODAY_ISO) - Date.parse(due)) / 86_400_000) : 0)

/** Every open item of the club, both directions. A Betriebskonto in minus is due with the Monatsabrechnung. */
export function openItems({ ledger, fees, tickets, vouchers, ibanOf }: { ledger: Ledger; fees: Fee[]; tickets: Ticket[]; vouchers: Voucher[]; ibanOf: (supplier: string) => string | undefined }): OpenItem[] {
  const sent = Object.values(ledger.statements).flatMap((s) => (s.state === 'versendet' && s.at ? [s.at] : [])).sort().pop()
  const accounts = members.filter((m: Member) => (ledger.balances[m.id] ?? 0) < -0.004).map((m): OpenItem => ({ id: `konto-${m.id}`, dir: 'in', kind: 'konto', who: m.name, what: 'Betriebskonto im Minus', amount: cent(-ledger.balances[m.id]), total: cent(-ledger.balances[m.id]), due: sent && addDays(sent, PAY_DAYS), to: `/mitglieder/${m.id}?tab=konto` }))
  const feeItems = fees.filter((f) => feeIsOpen(f) && f.invoice).map((f): OpenItem => ({ id: `fee-${f.id}`, dir: 'in', kind: 'beitrag', who: f.person, what: f.note, amount: f.amount, total: f.amount, due: f.due.split('.').reverse().join('-'), ref: f.invoice, to: '/mitglieder?tab=beitraege' }))
  const invoices = ledger.invoices.filter((i) => outOpen(i) > 0).map((i): OpenItem => ({ id: i.no, dir: 'in', kind: 'rechnung', who: i.customer, what: i.items.map((x) => x.text).join(', '), amount: outOpen(i), total: outTotal(i), due: i.due, ref: i.no, to: `/finanzen?tab=ausgang&nr=${i.no}` }))
  const guests = [
    ...tickets.filter((t) => !t.paid && t.status !== 'cancelled').map((t) => ({ t, what: 'Ticket' })),
    ...vouchers.filter((v) => !v.paid && v.status !== 'cancelled' && v.status !== 'written_off').map((t) => ({ t, what: 'Gutschein' })),
  ].map(({ t, what }): OpenItem => ({ id: t.code, dir: 'in', kind: 'gast', who: fullName(t.buyer), what, amount: openAmount(t), total: t.price, ref: t.code, to: `/tickets?tab=${what === 'Ticket' ? 'tickets' : 'gutscheine'}&open=${t.code}` }))
  const bills = ledger.receipts.filter((r) => isUnpaid(r, ledger) && openOfReceipt(r) > 0).map((r): OpenItem => ({ id: r.id, dir: 'out', kind: 'lieferant', who: r.supplier, what: r.number ? `Rechnung ${r.number}` : r.name, amount: openOfReceipt(r), total: r.amount, due: r.due, ref: r.number, iban: ibanOf(r.supplier), disputed: r.disputed, to: `/finanzen?tab=rechnungen&beleg=${r.id}` }))
  const payouts = ledger.payoutOrders.filter((o) => !o.lineId).map((o): OpenItem => ({ id: o.id, dir: 'out', kind: 'auszahlung', who: members.find((m) => m.id === o.memberId)?.name ?? '', what: o.reason, amount: o.amount, total: o.amount, due: o.at, ref: o.ref, iban: o.iban || memberIban({ id: o.memberId }), to: `/mitglieder/${o.memberId}?tab=konto` }))
  return [...accounts, ...feeItems, ...invoices, ...guests, ...bills, ...payouts].sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9'))
}

/** One level of the Mahnwesen: so many days after the due date (the first) or after the level before. */
export interface DunLevel { name: string; days: number; fee: number; text: string }
export type Claim = 'konto' | 'beitrag' | 'rechnung'
export interface DunConfig { on: boolean; levels: DunLevel[]; min: number; claims: Record<Claim, boolean> }
export interface DunRecord { level: number; /** ISO */ at: string; by: string }
interface Store { config: DunConfig; sent: Record<string, DunRecord[]>; paused: Record<string, string>; ordered: Record<string, string>; decided: Record<string, string> }
let store: Store = {
  config: {
    on: true, min: 10, claims: { konto: true, beitrag: true, rechnung: true },
    levels: [
      { name: 'Zahlungserinnerung', days: 7, fee: 0, text: 'Hallo {Name}, vielleicht ist es untergegangen: {Betrag} sind noch offen. Bitte überweise den Betrag bis {Frist}.' },
      { name: '1. Mahnung', days: 14, fee: 0, text: 'Guten Tag {Name}, {Betrag} sind weiterhin offen. Bitte überweisen Sie den Betrag bis {Frist}.' },
      { name: 'Letzte Mahnung', days: 14, fee: 0, text: 'Guten Tag {Name}, trotz Mahnung sind {Betrag} offen. Letzte Frist ist der {Frist}, danach entscheidet der Vorstand.' },
    ],
  },
  sent: { 'fee-f5': [{ level: 1, at: '2026-03-02', by: 'Eva Steiner' }, { level: 0, at: '2026-02-10', by: 'Eva Steiner' }] },
  paused: {}, ordered: {}, decided: {},
}
const listeners = new Set<() => void>()
const set = (p: Partial<Store>) => { store = { ...store, ...p }; listeners.forEach((l) => l()) }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

/** The next level that is due for an item today, or why there is none. */
export function nextLevel(i: OpenItem, s: Store): number | null {
  const { config } = s
  if (!config.on || i.dir !== 'in' || s.paused[i.id] || !i.due || i.amount < config.min) return null
  if (i.kind === 'gast' || !config.claims[i.kind as Claim]) return null
  const last = s.sent[i.id]?.[0]
  const next = last ? last.level + 1 : 0
  const level = config.levels[next]
  return level && overdueDays(last ? last.at : i.due) >= level.days ? next : null
}
/** The last level is through and the period is over: the board decides. */
export const forBoard = (i: OpenItem, s: Store) => {
  const last = s.sent[i.id]?.[0]
  return s.config.on && i.dir === 'in' && !s.decided[i.id] && !!last && last.level === s.config.levels.length - 1 && overdueDays(last.at) >= PAY_DAYS
}

export function useDunning() {
  const s = useSyncExternalStore(subscribe, () => store)
  return {
    ...s,
    setConfig: (config: DunConfig) => set({ config }),
    send: (items: { id: string; level: number }[], by: string) => set({ sent: { ...store.sent, ...Object.fromEntries(items.map((i) => [i.id, [{ level: i.level, at: TODAY_ISO, by }, ...(store.sent[i.id] ?? [])]])) } }),
    /** An empty reason takes the item back into the Mahnlauf. */
    pause: (id: string, reason: string) => { const { [id]: _gone, ...rest } = store.paused; set({ paused: reason ? { ...rest, [id]: reason } : rest }) },
    /** In a transfer file since this day; paid only once the bank line is there. */
    order: (ids: string[]) => set({ ordered: { ...store.ordered, ...Object.fromEntries(ids.map((id) => [id, TODAY_ISO])) } }),
    decide: (id: string, what: string) => set({ decided: { ...store.decided, [id]: what } }),
    nextOf: (i: OpenItem) => nextLevel(i, s),
    isForBoard: (i: OpenItem) => forBoard(i, s),
  }
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** The collected transfers as a SEPA file (pain.001) for the online banking. */
export function sepaFile(items: OpenItem[], club: { name: string; iban: string }) {
  const sum = items.reduce((n, i) => n + i.amount, 0).toFixed(2)
  const id = `FH-${TODAY_ISO.replace(/-/g, '')}`
  const tx = items.map((i, k) => `      <CdtTrfTxInf><PmtId><EndToEndId>${id}-${k + 1}</EndToEndId></PmtId><Amt><InstdAmt Ccy="EUR">${i.amount.toFixed(2)}</InstdAmt></Amt><Cdtr><Nm>${esc(i.who)}</Nm></Cdtr><CdtrAcct><Id><IBAN>${(i.iban ?? '').replace(/\s/g, '')}</IBAN></Id></CdtrAcct><RmtInf><Ustrd>${esc(i.ref ?? i.what)}</Ustrd></RmtInf></CdtTrfTxInf>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr><MsgId>${id}</MsgId><CreDtTm>${TODAY_ISO}T12:00:00</CreDtTm><NbOfTxs>${items.length}</NbOfTxs><CtrlSum>${sum}</CtrlSum><InitgPty><Nm>${esc(club.name)}</Nm></InitgPty></GrpHdr>
    <PmtInf><PmtInfId>${id}-1</PmtInfId><PmtMtd>TRF</PmtMtd><ReqdExctnDt><Dt>${TODAY_ISO}</Dt></ReqdExctnDt><Dbtr><Nm>${esc(club.name)}</Nm></Dbtr><DbtrAcct><Id><IBAN>${club.iban.replace(/\s/g, '')}</IBAN></Id></DbtrAcct>
${tx}
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`
}
