/** Invoices of the club (Ausgangsrechnungen) with their own number range, and the Gutschriften that cancel or refund them. */
export interface OutItem { text: string; amount: number; costCenterId?: string; categoryId?: string }
export interface OutPayment { /** ISO */ date: string; amount: number; how: string; lineId?: string }
export interface OutInvoice {
  no: string; /** ISO */ date: string; due: string; customer: string; memberId?: string; email?: string
  items: OutItem[]; payments: OutPayment[]
  /** A Gutschrift names the invoice it belongs to; its items are negative. */ creditFor?: string
  /** Cancelled by this Gutschrift. */ cancelledBy?: string; reason?: string
  source: 'hand' | 'verkauf' | 'mitgliedschaft'
}
export type OutState = 'offen' | 'teil' | 'ueberfaellig' | 'bezahlt' | 'storniert' | 'gutschrift'
export const OUT_STATE: Record<OutState, { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' }> = {
  offen: { label: 'Offen', tone: 'neutral' }, teil: { label: 'Teilweise bezahlt', tone: 'warn' }, ueberfaellig: { label: 'Überfällig', tone: 'bad' },
  bezahlt: { label: 'Bezahlt', tone: 'ok' }, storniert: { label: 'Storniert', tone: 'neutral' }, gutschrift: { label: 'Gutschrift', tone: 'neutral' },
}
const cent = (n: number) => Math.round(n * 100) / 100
export const outTotal = (i: OutInvoice) => cent(i.items.reduce((n, x) => n + x.amount, 0))
export const outPaid = (i: OutInvoice) => cent(i.payments.reduce((n, x) => n + x.amount, 0))
export const outOpen = (i: OutInvoice) => (i.cancelledBy || i.creditFor ? 0 : Math.max(0, cent(outTotal(i) - outPaid(i))))
export function outState(i: OutInvoice, today: string): OutState {
  if (i.creditFor) return 'gutschrift'
  if (i.cancelledBy) return 'storniert'
  if (outOpen(i) < 0.005) return 'bezahlt'
  if (i.due < today) return 'ueberfaellig'
  return i.payments.length ? 'teil' : 'offen'
}
/** The running number of the year; the last one given out before this prototype starts. */
export const LAST_INVOICE_NO = 158
export const invoiceNo = (n: number, year: string) => `RE-${year}-${String(n).padStart(4, '0')}`

export const seedInvoices: OutInvoice[] = [
  { no: 'RE-2026-0158', date: '2026-10-28', due: '2026-11-11', customer: 'Filmstudio Alpin GmbH', email: 'office@filmstudio-alpin.example', source: 'hand', payments: [], items: [{ text: 'Rundflug für Luftaufnahmen, 1,5 Stunden', amount: 480, costCenterId: 'cc-fcharter', categoryId: 'e-charter' }] },
  { no: 'RE-2026-0151', date: '2026-10-02', due: '2026-10-16', customer: 'Fliegerclub Donautal', email: 'kassa@fc-donautal.example', source: 'hand', payments: [{ date: '2026-10-20', amount: 150, how: 'Überweisung' }], items: [{ text: 'Hangarplatz September und Oktober', amount: 360, costCenterId: 'cc-platz', categoryId: 'e-charter' }] },
  { no: 'RE-2026-0139', date: '2026-09-10', due: '2026-09-24', customer: 'Gemeinde Wiesental', email: 'amt@wiesental.example', source: 'hand', payments: [{ date: '2026-09-21', amount: 250, how: 'Überweisung' }], items: [{ text: 'Vorführung beim Gemeindefest', amount: 250, costCenterId: 'cc-verein', categoryId: 'e-charter' }] },
]

/** Customers that are not members: other clubs, companies, charter customers. */
export interface Customer { name: string; email: string; address: string }
export const seedCustomers: Customer[] = [
  { name: 'Filmstudio Alpin GmbH', email: 'office@filmstudio-alpin.example', address: 'Studioweg 4, 5020 Salzburg' },
  { name: 'Fliegerclub Donautal', email: 'kassa@fc-donautal.example', address: 'Flugplatzstraße 1, 4081 Hartkirchen' },
  { name: 'Gemeinde Wiesental', email: 'amt@wiesental.example', address: 'Hauptplatz 1, 4600 Wiesental' },
]
