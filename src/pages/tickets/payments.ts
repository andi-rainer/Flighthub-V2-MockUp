import { eur } from '../../data'
import type { PaymentEvent, PaymentTarget } from '../finance/ledger'
import { fullName, type LogEntry, type PayProof, type Person, type Ticket, type Voucher } from './data'

/** "06.11." → ISO of the latest such day that is not in the future. */
export function isoFromDm(dm: string, todayIso: string): string {
  const [d, m] = dm.split('.')
  const year = Number(todayIso.slice(0, 4))
  const iso = `${year}-${m}-${d}`
  return iso > todayIso ? `${year - 1}-${m}-${d}` : iso
}

/** What Finanzen shows for the money of one voucher or ticket. */
export const payTarget = (what: 'Gutschein' | 'Ticket', code: string, buyer: Person): PaymentTarget => ({ kind: 'zahlung', code, label: `${what} ${code} · ${fullName(buyer)}` })

const how = (e: PaymentEvent) => (e.method === 'bank' ? `Überweisung vom ${e.date}` : `${e.method === 'card' ? 'Karte' : 'bar'} am ${e.date}`)
const entry = (e: PaymentEvent, todayIso: string, text: string): LogEntry => ({ id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, at: `${todayIso} ${new Date().toTimeString().slice(0, 5)}`, by: e.by, kind: 'event', text })
const cent = (n: number) => Math.round(n * 100) / 100

/** Counts a payment toward the price: paid is only who paid all of it. */
function pay<T extends Voucher | Ticket>(x: T, e: PaymentEvent, todayIso: string): T {
  const received = cent((x.received ?? 0) + e.amount), full = received >= x.price - 0.004
  const rest = full ? '' : `, offen ${eur(cent(x.price - received))}`
  return { ...x, proof: full ? undefined : x.proof, received, paid: full, pay: e.method, paidOn: isoFromDm(e.date, todayIso), payLineId: e.lineId, log: [...x.log, entry(e, todayIso, `Zahlung ${eur(e.amount)} ${how(e)}${rest}, Rechnung ${e.invoice} gesendet`)] }
}

/** A payment reached a voucher: it is paid, an unpaid one becomes usable. Money after that is a top-up. Money out is a refund. */
export function payVoucher(v: Voucher, e: PaymentEvent, todayIso: string): Voucher {
  if (e.amount < 0) return { ...v, refunded: true, log: [...v.log, entry(e, todayIso, `Erstattung ${eur(-e.amount)} ${how(e)}, Gutschrift ${e.invoice} gesendet`)] }
  if (v.paid) return { ...v, topUp: cent((v.topUp ?? 0) + e.amount), topUpOpen: undefined, log: [...v.log, entry(e, todayIso, `Aufzahlung ${eur(e.amount)} ${how(e)}, Rechnung ${e.invoice} gesendet`)] }
  const next = pay(v, e, todayIso)
  return { ...next, status: next.paid && v.status === 'unpaid' ? (v.bookingId ? 'reserved' : 'active') : v.status }
}

/** A payment (amount > 0) or a refund (amount < 0) reached a ticket. */
export function payTicket(t: Ticket, e: PaymentEvent, todayIso: string): Ticket {
  if (e.amount < 0) return { ...t, refunded: true, log: [...t.log, entry(e, todayIso, `Erstattung ${eur(-e.amount)} ${how(e)}, Gutschrift ${e.invoice} gesendet`)] }
  return pay(t, e, todayIso)
}

/** Someone checked the confirmation of a transfer that is not in Finanzen yet: the guest may fly, the treasurer assigns the money later. */
export function confirmProof<T extends Voucher | Ticket>(x: T, proof: PayProof, todayIso: string): T {
  const text = `Überweisungsbestätigung geprüft${proof.note ? ` (${proof.note})` : ''}, Eingang in Finanzen noch offen`
  return { ...x, proof, log: [...x.log, { id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, at: `${todayIso} ${new Date().toTimeString().slice(0, 5)}`, by: proof.by, kind: 'event', text }] }
}
