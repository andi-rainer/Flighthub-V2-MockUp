import { useMemo, useRef, useState } from 'react'
import {
  AUSLAGE_ID, bankLines, CARD_ID, CASH_ID, eur, expenseDone, expenseLines, expenseReceipts, historyDone, historyLines, historyReceipts, incomeDone, incomeLines, incomeReceipts, incomeStatementLines, initialCategories, initialCostCenters, initialMoneyAccounts, initialReceipts, initialReleased, members,
  type BankLine, type Category, type CostCenter, type MoneyAccount, type Receipt, type Released, type SingleTarget, type Split, type Target,
} from '../../data'
import { countedSum, seedCounts, type CashCount, type DayReport, type DayCashLine, type DayReportLine, type NotFlownLine } from './cashDocs'
import { seedLoans, type Loan } from './loans'
import { invoiceNo, LAST_INVOICE_NO, outOpen, outTotal, seedInvoices, type OutInvoice } from './outgoing'

/** A voucher or ticket was paid (amount > 0) or refunded (amount < 0): by a bank line that was assigned, or by cash. */
export interface PaymentEvent { code: string; amount: number; method: 'cash' | 'card' | 'bank'; /** "dd.MM." */ date: string; lineId: string; by: string; /** Invoice (or Gutschrift) written for it. */ invoice: string }
export type PaymentTarget = Extract<Target, { kind: 'zahlung' }>
const TODAY = '2026-11-07'
/** "2026-11-07" → "07.11." */
export const dmOf = (iso: string) => `${iso.slice(8)}.${iso.slice(5, 7)}.`
/** "2026-11-07" → "2026-11" */
export const monthOf = (iso: string) => iso.slice(0, 7)

/** A booking without a receipt is an exception: it is allowed, but never silent (reason, person, day). It ends when a receipt is linked. */
/** Why a booking has no receipt (shared with the Bordbuch). */
/** [Entwurf] The reason that makes the bank statement the document: bank interest and fees, donations. It covers the booking, no Eigenbeleg. */
export const STATEMENT = 'Kontoauszug genügt (Zinsen, Spesen, Spende)'
/**
 * A difference between a payment and its documents that is explained instead of covered by another document: Skonto (paid less than the
 * invoices, shown by the invoice terms), Bankspesen (paid more, shown by the bank statement) and Rundung (small, up to `ROUND_LIMIT`).
 * `amount` in euros, signed as it counts toward the booking: + fills a booking that is short of documents, − takes away from documents
 * that exceed it. Money that left the club for it (+) is booked on its own cost center and category; Skonto moved no money.
 */
export interface LineDiff { kind: 'skonto' | 'spesen' | 'rundung'; amount: number; reason: string; costCenterId?: string; categoryId?: string; by: string; at: string }
export const DIFF_LABEL: Record<LineDiff['kind'], string> = { skonto: 'Skonto', spesen: 'Bankspesen', rundung: 'Rundung' }
/** [Entwurf] Largest difference that may be booked as Rundung, in euros. */
export const ROUND_LIMIT = 1
export const NO_RECEIPT_REASONS = ['Beleg kommt später', STATEMENT, 'Beleg verloren', 'Vereinstankstelle, kein Beleg', 'Barzahlung ohne Beleg', 'Sonstiges'] as const
/** A new receipt: the file AND its data. */
export interface NewReceipt {
  file: string; supplier: string; number: string; date: string; amount: number; note?: string; lineId?: string; splits?: Split[]; fuel?: { liters: number; perLiter: number }; source?: Receipt['source']
  /** Zahlungsziel (ISO). */ due?: string
  /** Paid in cash from this money account (Kassa): the line is created with the receipt, booked at once when `splits` are given. */ cashAccountId?: string
  /** [Entwurf] A document of the club for money in (Ausgangsbeleg). */ outgoing?: boolean
}
/** Eigenbeleg: a document the club writes itself for a booking without a receipt (who got the money, what for). The exception stays. */
export interface OwnReceipt {
  no: string; payee: string; purpose: string; /** ISO */ date: string; amount: number; file: string
  /** [Entwurf] Above the limit of the club (`ownLimit`, fixed when created) a second person signs; until then it does not cover the booking. */ needsSecond?: boolean
  second?: OwnSignature
  /** [Entwurf] First signature: the person who hands it in (the member for an Auslage, otherwise who created it). Missing on older ones: `NoReceipt.by`. */
  first?: OwnSignature
}
/** [Entwurf] A signature on an Eigenbeleg: in-app confirmation with name, day and time. */
export interface OwnSignature { by: string; /** "dd.MM." */ at: string; /** "14:32" */ time?: string }
/** [Entwurf] An Auslage without receipt: the member signs the Eigenbeleg when handing it in; it becomes the Eigenbeleg of the booking. */
export interface ExpenseOwn { reason: string; doc: OwnReceipt }
export interface NoReceipt { reason: string; by: string; /** "dd.MM." */ at: string; own?: OwnReceipt }
/** Where a booking of a Betriebskonto comes from: the account links to it, and the source links back. `lineId` is the booking on a money account (bank, Kassa). */
export interface EntrySource { kind: 'flug' | 'sprungtag' | 'sprungkarte' | 'bank' | 'kassa' | 'karte' | 'auslage' | 'beitrag'; lineId?: string; /** The part of a split line (position when it was booked): two equal parts for one member stay apart. */ part?: number }
export interface Entry { date: string; text: string; amount: number; reversed?: boolean; storno?: boolean; /** The invoice behind it (an Auslage): the account links to it. */ receiptId?: string; source?: EntrySource }
/**
 * [Entwurf] A payout of credit by bank transfer (Zahlungsauftrag): the treasurer sends it in online banking. Nothing is booked yet; the
 * outgoing line of the bank statement is suggested for it and books the Betriebskonto. Until then the amount is reserved (no second payout).
 */
export interface PayoutOrder { id: string; memberId: string; amount: number; iban: string; reason: string; /** Verwendungszweck */ ref: string; by: string; /** ISO */ at: string; /** The bank line that carried it out. */ lineId?: string }
/** [Entwurf] Limits of the Betriebskonten, set by the treasurer: `remindBelow` = Offene Posten from this balance down; `lowBelow` = the member is warned below this balance. */
export interface AccountRules { remindBelow: number; lowBelow: number }
/** A reminder sent to a member (Zahlungserinnerung). */
export interface Reminder { /** ISO */ at: string; by: string; count: number }
export type StatementState = 'entwurf' | 'freigabe' | 'versendet'
/** The month-end statements of all members: drafted, put up for approval, sent. */
export interface MonthStatement { state: StatementState; /** ISO, when sent */ at?: string; by?: string }
/** A member says money is on its way (a transfer) or was handed over (cash): the treasurer matches it. */
/** A membership fee paid: by cash (Kassa) or by a bank line. */
export interface FeePayment { method: 'bar' | 'bank'; lineId: string; /** ISO */ at: string }
/** A change to a booking after it was booked. */
export interface LogEntry { at: string; by: string; text: string }
/** Where an amount of a booking or an invoice is coded: always positive. */
export interface Coding { costCenterId: string; categoryId: string; amount: number }
/**
 * A cash expense of a member (paid privately, for example fuel) waiting for the treasurer. Nothing is booked and nothing is credited before
 * the check; then it is booked on cost centers and credited to the Betriebskonto. Every cash expense goes this way, fuel too.
 */
export interface ExpenseRequest {
  id: string; memberId: string; receiptId: string; description: string; /** ISO */ submitted: string
  /** `rueckfrage`: the treasurer asked something, the member has to answer first. */
  status: 'offen' | 'rueckfrage' | 'gutgeschrieben' | 'abgelehnt' | 'storniert'; rejectReason?: string; question?: string; answer?: string
  /** How it was paid back, and its booking. */ paidVia?: RefundWay; lineId?: string; decidedBy?: string
  /** Who submitted it, when the treasurer credited someone else (a wrong person was chosen). */
  changedFrom?: string
  origin: 'Mitglied' | 'Bordbuch'
  /** [Entwurf] No receipt: the Eigenbeleg the member signed (then `receiptId` is empty). */
  own?: ExpenseOwn
  /** What the member said it was for (fuel of an aircraft): the treasurer starts from it. */
  suggested?: { costCenterId: string; categoryId: string }
}
/** Credited to the Betriebskonto, paid from the Kassa, or ordered as a transfer. */
export type RefundWay = 'konto' | 'bar' | 'bank'
/** A booking of a released month that was taken back: the reversal and the new coding are in the first open month. */
export interface Cancelled { reason: string; by: string; at: string }
/** What the treasurer books of an expense: who gets the credit, the receipt as read, the cost coding and the booking text (empty: supplier and number). */
export interface ExpenseBooking { memberId: string; receipt: NewReceipt; splits: Split[]; text?: string; /** [Entwurf] The person who credits it also countersigns the Eigenbeleg. */ countersign?: boolean }
export type { Released }

/**
 * [Entwurf] A posting that moves no money (Umlage): the share of a flight that a cost center bears instead of a Betriebskonto. The cost
 * center gets the cost ("Flugkosten (Umlage)"), the aircraft the same amount as income ("Flugleistung (Umlage)"), so the club's result does
 * not change but the Sparte carries its flights. Only in the Ergebnis and the evaluation of a cost center, never on a money account.
 */
export interface InternalPosting { id: string; /** ISO */ date: string; text: string; coding: Coding[]; source: { kind: 'flug'; flightId: string } | { kind: 'verkauf'; code: string } | { kind: 'sprung'; memberId: string } | { kind: 'korrektur'; lineId: string } }
export const UMLAGE_COST = 'k-umlage'
export const UMLAGE_INCOME = 'e-umlage'
/** Income of what is charged to Betriebskonten: booked in the same step as the charge. */
export const FLIGHT_INCOME = 'e-flug'
export const JUMP_INCOME = 'e-sprung'
/** The shares of an amount by percent, in whole cents that add up to the amount: no cent is lost or made by rounding each share. */
export function shareAmounts(amount: number, percents: number[]): number[] {
  let sum = 0, before = 0
  return percents.map((p) => {
    sum += p
    const upTo = Math.round(amount * sum)
    const share = (upTo - before) / 100
    before = upTo
    return share
  })
}
/** A charged flight without money moving: one coding pair per cost center part (Umlage), and the income of the aircraft for every part that is charged to a Betriebskonto. */
export function flightUmlage(f: { id: string; date: string; aircraft: string; minutes: number; amount: number; split: { who: string; memberId?: string; costCenterId?: string; percent: number }[] }, costCenters: CostCenter[], iso: string): InternalPosting | null {
  const plane = costCenters.find((c) => c.name === f.aircraft)
  const shares = shareAmounts(f.amount, f.split.map((s) => s.percent))
  const coding = f.split.flatMap((s, i): Coding[] => {
    if (s.memberId) { return plane && shares[i] > 0 ? [{ costCenterId: plane.id, categoryId: FLIGHT_INCOME, amount: shares[i] }] : [] }
    // Older flights know the cost center only by its label "Kostenstelle <name>".
    const cc = costCenters.find((c) => (s.costCenterId ? c.id === s.costCenterId : `Kostenstelle ${c.name}` === s.who))
    const share = shares[i]
    // An aircraft that pays its own flight gets no pair: the flight would only raise its operating cost.
    if (!cc || share <= 0 || cc.id === plane?.id) return []
    return [{ costCenterId: cc.id, categoryId: UMLAGE_COST, amount: share }, ...(plane ? [{ costCenterId: plane.id, categoryId: UMLAGE_INCOME, amount: share }] : [])]
  })
  return coding.length ? { id: `ip-${f.id}`, date: iso, text: `Flug ${f.date} ${f.aircraft}, ${f.minutes} min`, coding, source: { kind: 'flug', flightId: f.id } } : null
}

/**
 * The payout order an outgoing bank transfer carries out: same amount, and the bank text names it. The reference of an order is unique and
 * decides; only a text without any reference falls back to the name of the member. The amount alone is no evidence, and with two candidates
 * none is taken. Cash never carries out an order.
 */
export function payoutOrderOf(line: BankLine, amount: number, orders: PayoutOrder[], accounts: MoneyAccount[], memberId?: string): PayoutOrder | undefined {
  if (line.amount >= 0 || accounts.find((a) => a.id === line.accountId)?.kind === 'bar') return undefined
  const text = line.text.toLowerCase()
  const named = orders.filter((o) => text.includes(o.ref.toLowerCase()))
  const byName = (o: PayoutOrder) => text.includes(members.find((m) => m.id === o.memberId)?.name.toLowerCase() ?? o.ref.toLowerCase())
  const hits = (named.length > 0 ? named : orders.filter(byName)).filter((o) => !o.lineId && (!memberId || o.memberId === memberId) && Math.abs(o.amount - Math.abs(amount)) < 0.005)
  return hits.length === 1 ? hits[0] : undefined
}

/** The cost center coding of an amount: a booking on cost centers codes it by percent, other targets code nothing. */
export function targetCoding(t: Target | undefined, amount: number, receiptId?: string): Coding[] {
  if (!t) return []
  if (t.kind === 'buchung' || t.kind === 'auslage') return t.splits.map((s) => ({ costCenterId: s.costCenterId, categoryId: s.categoryId, amount: Math.round(amount * s.percent) / 100 }))
  if (t.kind === 'teilung') return t.parts.filter((p) => (receiptId ? p.receiptId === receiptId : true)).flatMap((p) => targetCoding(p.target, receiptId ? amount : p.amount))
  return []
}

export interface Ledger {
  lines: BankLine[]
  /** The running number of every booking, per year and without gaps. */
  numbers: Record<string, string>
  done: Record<string, Target>
  /** [Entwurf] Postings without money (Umlage of flight costs): only in the Ergebnis and the evaluation of a cost center. */
  internal: InternalPosting[]
  postInternal: (p: InternalPosting) => void
  /** Storno of an internal posting: the opposite posting is added, both stay. */ reverseInternal: (id: string, reason: string) => void
  balances: Record<string, number>
  /** The cash box (Kassa), as a balance of the money account of the same name. */
  cash: number
  history: Record<string, Entry[]>
  receipts: Receipt[]
  /** Lines that are booked without a receipt on purpose. */
  exempt: Record<string, NoReceipt>
  /** Differenzposten of a booking (Skonto, Bankspesen, Rundung). */
  diffs: Record<string, LineDiff[]>
  costCenters: CostCenter[]
  categories: Category[]
  accounts: MoneyAccount[]
  /** Released periods ("YYYY-MM"): what they hold is locked. */
  released: Record<string, Released>
  /** Changes made to a booking after it was booked. */
  log: Record<string, LogEntry[]>
  toast: string | null
  label: (t: Target) => string
  kindOf: (t: Target) => string
  balanceOf: (accountId: string) => number
  accountName: (accountId: string) => string
  /** Locked: its period was released. */
  isLocked: (iso: string) => boolean
  /** Where an invoice is coded: by its booking, or, while it is not booked, by what was entered with it. */
  codingOfReceipt: (r: Receipt) => Coding[]
  codingOfLine: (l: BankLine) => Coding[]
  assign: (lineId: string, target: Target) => void
  assignMany: (items: { lineId: string; target: Target }[]) => void
  /** Text and cost centers of a booking that is already booked (its period must be open). */
  editLine: (lineId: string, p: { bookingText?: string; splits?: Split[] }, by: string) => void
  /** A booking by hand, for a cash box, a savings book or whatever the statement does not bring. */
  addLine: (l: { accountId: string; date: string; text: string; amount: number }) => void
  /** Money moves from one account of the club to another: two postings. */
  transfer: (t: { from: string; to: string; amount: number; date: string; text?: string }) => void
  /**
   * A line that is money between the club's own accounts (ATM withdrawal into the Kassa, deposit on the savings book): booked as a transfer and
   * linked to its counter booking on the other account. `counterId`: the counter booking is already there; none: it is created.
   */
  bookTransferLine: (lineId: string, accountId: string, counterId?: string) => void
  /** The payout of a payment service arrived: the gross amount leaves its account, the fee is a cost, the rest is the bank line. */
  settlePayout: (p: { lineId: string; accountId: string; no: string; gross: number; by: string }) => void
  /** Wrong coding in a released month: the old one is taken back and the right one booked, both in the first open month. */
  correctLine: (lineId: string, splits: Split[], reason: string, by: string) => void
  cancelled: Record<string, Cancelled>
  /** One payment covers a part of an invoice. */
  payPart: (receiptId: string, lineId: string, by: string) => void
  loans: Loan[]
  addLoan: (l: Omit<Loan, 'id'>) => void
  /** A bank line is the instalment of a loan: repayment lowers the debt, interest is a cost. */
  payLoan: (lineId: string, loanId: string, interest: number) => void
  /** Reasons given when a released month was opened again. */
  reopened: { month: string; by: string; at: string; reason: string }[]
  /** A short message at the bottom of the page. */
  notify: (message: string) => void
  /** [Entwurf] The day-closing reports (Tagesabschluss-Beleg) of closed Sprungtage: each is the receipt of the Kassa booking of that day. */
  dayReports: DayReport[]
  /**
   * Closes a Sprungtag: charges the Betriebskonten, credits the cash received, books the cash of the day as ONE Kassa line split on the members
   * and links the report to it as its receipt. Guests who paid by ticket are booked one by one before (`bookCash`).
   */
  closeDay: (c: { dayId: string; date: string; aircraft: string; flights: number; jumps: number; lines: DayReportLine[]; by: string; /** [Entwurf] "17:42" */ time?: string; /** [Entwurf] Kassa before the closing. */ cashBefore?: number; /** [Entwurf] Tandem guests who did not fly. */ notFlown?: NotFlownLine[]; /** [Entwurf] Members were already settled one by one during the day (charge and own Kassa booking): nothing is booked for them here. */ settled?: boolean; /** [Entwurf] The Kassa bookings of the day, for the report. */ cashBookings?: DayCashLine[] }) => DayReport
  /** [Entwurf] Cash counts (Zählprotokolle), newest first. */
  counts: CashCount[]
  /** Counts a cash account: Soll is the balance in the books, Ist the pieces; a difference becomes a marked booking (exception with reason, person, day). */
  countCash: (c: { accountId: string; date: string; pieces: Record<string, number>; reason?: string; by: string }) => void
  addAccount: (a: Omit<MoneyAccount, 'id'>) => void
  patchAccount: (id: string, p: Partial<MoneyAccount>) => void
  release: (month: string, by: string) => void
  reopen: (month: string, by: string, reason: string) => void
  /** `date` is the day the money came in (ISO), it may be days before the booking. Default: today. */
  /** Returns the id of the Kassa booking. */
  cashDeposit: (memberId: string, amount: number, text?: string, date?: string, via?: 'bar' | 'karte') => string
  /** [Entwurf] Credit paid back to a member (Guthaben auszahlen): an outgoing line on the bank or the Kassa, booked on the Betriebskonto. Returns the id of the line. */
  payout: (p: { memberId: string; amount: number; accountId: string; text: string; date?: string }) => string
  /** [Entwurf] Payout by transfer: an order, not a booking. The bank line books it later. */
  payoutOrders: PayoutOrder[]
  orderPayout: (o: Omit<PayoutOrder, 'id' | 'ref' | 'at' | 'lineId'>) => PayoutOrder
  /** Open payout orders of a member (reserved credit). */
  pendingPayout: (memberId: string) => number
  accountRules: AccountRules
  setAccountRules: (r: AccountRules) => void
  reminders: Record<string, Reminder>
  /** The treasurer sent a Zahlungserinnerung to these members. */
  remind: (memberIds: string[], by: string) => void
  statements: Record<string, MonthStatement>
  setStatement: (month: string, state: StatementState, by: string) => void
  feePayments: Record<string, FeePayment>
  /** A membership fee is paid: cash is booked in the Kassa, a transfer is a bank line assigned to the fee; both are booked as income at once. */
  payFee: (p: { feeId: string; person: string; invoice?: string; amount: number; method: 'bar' | 'bank'; lineId?: string; dateIso: string }) => void
  /** `source`: where the charge comes from (default: a flight). */
  charge: (memberId: string, amount: number, text: string, source?: EntrySource['kind']) => void
  /** A counter booking. A cash deposit reverses its Kassa booking, a transfer goes back to the open bank lines. */
  storno: (memberId: string, index: number, reason?: string) => void
  /** Cash that came in (amount > 0) or went out for a voucher or ticket: a cash posting with its date, the cash box moves. */
  /** Korrektur of a checked Sprungtag in the Kassa: only the difference, the Tagesabschluss is its document. */
  correctCash: (c: { amount: number; text: string; reason: string; date: string; by: string }) => void
  bookCash: (target: PaymentTarget, amount: number, dateIso: string, by: string, method?: 'cash' | 'card') => void
  /**
   * What was sold in advance becomes income (flown, not appeared, written off) or stops being income (a no-show that may come after all:
   * negative amount). No money moves.
   */
  postSale: (p: { code: string; amount: number; categoryId: string; text: string; date?: string }) => void
  /** Invoices of the club and their Gutschriften, newest first. */
  invoices: OutInvoice[]
  /** Writes an invoice and returns its number. */
  addInvoice: (i: Omit<OutInvoice, 'no' | 'payments'>) => string
  /** Money for an invoice, also in parts: cash and card create the booking, a bank line is assigned. */
  payInvoice: (p: { no: string; amount: number; method: 'cash' | 'card' | 'bank'; lineId?: string; date: string }) => void
  /** The only correction of an invoice that was sent: a Gutschrift over the same amount. */
  cancelInvoice: (no: string, reason: string) => void
  linkReceipt: (receiptId: string, lineId: string) => void
  unlinkReceipt: (receiptId: string) => void
  /**
   * The invoices of a booking as one change: exactly these are linked to it afterwards (others are released). The caller makes sure they
   * cover the amount exactly or that the list is empty. `by` goes into the change log of the booking.
   */
  setLineReceipts: (lineId: string, receiptIds: string[], by: string, diffs?: LineDiff[]) => void
  markNoReceipt: (lineId: string, reason: string, by: string) => void
  /** The exception with an Eigenbeleg as its document. */
  markOwnReceipt: (lineId: string, reason: string, by: string, own: OwnReceipt) => void
  clearNoReceipt: (lineId: string) => void
  /** [Entwurf] From this amount (€) an Eigenbeleg needs a second signature. Set by the treasurer. */
  ownLimit: number
  setOwnLimit: (n: number) => void
  /** [Entwurf] The second person signs the Eigenbeleg of this booking. */
  signOwnReceipt: (lineId: string, by: string, time?: string) => void
  /** Returns the id of the new receipt. */
  createReceipt: (r: NewReceipt) => string
  expenses: ExpenseRequest[]
  expenseOf: (receiptId: string) => ExpenseRequest | undefined
  /** A member hands in a cash expense: the receipt is kept, nothing is booked yet. Returns the id of the receipt. */
  submitExpense: (e: { memberId: string; receipt: NewReceipt; description: string; suggested?: ExpenseRequest['suggested']; origin: ExpenseRequest['origin']; own?: ExpenseOwn }) => string
  /** The treasurer checked it: booked on cost centers and credited to the member. `receipt` is what was checked (corrected if needed). */
  approveExpense: (id: string, e: ExpenseBooking, by: string, via: RefundWay) => void
  /** Asks the member, who answers in Mein Konto. */ askExpense: (id: string, question: string, by: string) => void
  answerExpense: (id: string, answer: string) => void
  /** A booked Auslage was wrong: credit and costs are taken back. */ cancelExpense: (lineId: string, reason: string, by: string) => void
  rejectExpense: (id: string, reason: string, by: string) => void
  /** A member paid privately: the invoice is booked on cost centers and the amount is credited to the member's Betriebskonto. */
  bookExpense: (e: ExpenseBooking & { receiptId?: string }) => string
  patchReceipt: (id: string, p: Partial<Pick<Receipt, 'splits' | 'due' | 'disputed'>>) => void
  createCashLine: (receiptId: string) => void
  addCostCenter: (name: string, kind: CostCenter['kind']) => void
  addCategory: (name: string, type: Category['type'], fixed: boolean) => void
  patchCostCenter: (id: string, p: Partial<CostCenter>) => void
  patchCategory: (id: string, p: Partial<Category>) => void
}

/** Cash expenses of members as the treasurer finds them: three to check (one of them fuel from the Bordbuch), one sent back. */
const seedExpenses: ExpenseRequest[] = [
  { id: 'x1', memberId: 'm2', receiptId: 'r9', description: 'Treibstoff OE-DZA, 48 L', submitted: '2026-11-06', status: 'offen', origin: 'Bordbuch', suggested: { costCenterId: 'cc-oedza', categoryId: 'k-fuel' } },
  { id: 'x2', memberId: 'm1', receiptId: 'r10', description: 'Schrauben und Klebeband für den Hangar', submitted: '2026-11-05', status: 'offen', origin: 'Mitglied' },
  { id: 'x3', memberId: 'm4', receiptId: 'r11', description: 'getankt vor dem Charterflug', submitted: '2026-11-04', status: 'offen', origin: 'Mitglied', suggested: { costCenterId: 'cc-oekfr', categoryId: 'k-fuel' } },
  { id: 'x4', memberId: 'm3', receiptId: 'r12', description: 'Kaffee für den Vereinsabend', submitted: '2026-10-30', status: 'abgelehnt', origin: 'Mitglied', rejectReason: 'Bewirtung bitte vorab mit dem Vorstand abstimmen', decidedBy: 'Eva Steiner' },
]

/** Prototype state only. In the real app every one of these is a ledger posting. */
export function useLedger(onPayment?: (e: PaymentEvent) => void, seedInternal: InternalPosting[] = []): Ledger {
  const [lines, setLines] = useState<BankLine[]>([...bankLines, ...historyLines, ...incomeLines, ...expenseLines])
  const [done, setDone] = useState<Record<string, Target>>({ ...historyDone, ...incomeDone, ...expenseDone })
  const [balances, setBalances] = useState<Record<string, number>>(() => Object.fromEntries(members.map((m) => [m.id, m.balance])))
  const [history, setHistory] = useState<Record<string, Entry[]>>(() =>
    Object.fromEntries(members.map((m) => [m.id, [
      { date: '31.10.', text: 'Sprungtag: 1 Sprung', amount: -28, source: { kind: 'sprungtag' } },
      { date: '24.10.', text: 'Einzahlung bar', amount: 100, source: { kind: 'kassa' } },
    ]])))
  const [accountRules, setAccountRules] = useState<AccountRules>({ remindBelow: -100, lowBelow: 20 })
  const [reminders, setReminders] = useState<Record<string, Reminder>>({ m4: { at: '2026-11-02', by: 'Eva Steiner', count: 1 } })
  const [statements, setStatements] = useState<Record<string, MonthStatement>>({ '2026-09': { state: 'versendet', at: '2026-10-07', by: 'Eva Steiner' }, '2026-10': { state: 'entwurf' } })
  const [feePayments, setFeePayments] = useState<Record<string, FeePayment>>({})
  const [receipts, setReceipts] = useState<Receipt[]>([...initialReceipts, ...historyReceipts, ...expenseReceipts, ...incomeReceipts])
  const [diffs, setDiffs] = useState<Record<string, LineDiff[]>>({})
  const [exempt, setExempt] = useState<Record<string, NoReceipt>>(() => Object.fromEntries(incomeStatementLines.map((id) => [id, { reason: STATEMENT, by: 'Eva Steiner', at: '31.12.' }])))
  const [ownLimit, setOwnLimit] = useState(100)
  /** The dummy keeps no IBAN of a member: one made up from the member number. */
  const ibanOf = (id: string) => `AT48 3400 0000 0${1000 + Number(id.replace(/\D/g, ''))} 0042`
  const dropExempt = (lineId?: string) => lineId && setExempt((e) => { const { [lineId]: _gone, ...rest } = e; return rest })
  const [costCenters, setCostCenters] = useState<CostCenter[]>(initialCostCenters)
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [accounts, setAccounts] = useState<MoneyAccount[]>(initialMoneyAccounts)
  const [released, setReleased] = useState<Record<string, Released>>(initialReleased)
  const [log, setLog] = useState<Record<string, LogEntry[]>>({})
  const [expenses, setExpenses] = useState<ExpenseRequest[]>(seedExpenses)
  const [dayReports, setDayReports] = useState<DayReport[]>([])
  const [counts, setCounts] = useState<CashCount[]>(seedCounts)
  const [cancelled, setCancelled] = useState<Record<string, Cancelled>>({})
  const [reopened, setReopened] = useState<Ledger['reopened']>([])
  const [loans, setLoans] = useState<Loan[]>(seedLoans)
  // Seeds in the order of their dates, everything after them in the order it was booked.
  const seedIds = useRef(new Set(lines.map((l) => l.id)))
  const numbers = useMemo(() => {
    const order = [...lines.filter((l) => seedIds.current.has(l.id)).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)), ...lines.filter((l) => !seedIds.current.has(l.id)).reverse()]
    const next: Record<string, number> = {}
    return Object.fromEntries(order.map((l) => { const y = l.date.slice(0, 4); next[y] = (next[y] ?? 0) + 1; return [l.id, `B-${y}-${String(next[y]).padStart(4, '0')}`] }))
  }, [lines])
  const [toast, setToast] = useState<string | null>(null)
  const [internal, setInternal] = useState<InternalPosting[]>(seedInternal)
  const [payoutOrders, setPayoutOrders] = useState<PayoutOrder[]>([])

  const [invoices, setInvoices] = useState<OutInvoice[]>(seedInvoices)
  const lastNo = useRef(LAST_INVOICE_NO)
  const nextNo = () => invoiceNo(++lastNo.current, TODAY.slice(0, 4))
  /** Every payment of a ticket or voucher has its document: an invoice marked as paid, a refund a Gutschrift. */
  const saleInvoice = (target: PaymentTarget, amount: number, how: string, date: string, lineId: string) => {
    const no = nextNo()
    const [text, customer] = target.label.split(' · ').length > 1 ? [target.label.split(' · ').slice(0, -1).join(' · '), target.label.split(' · ').at(-1)!] : [target.label, '']
    setInvoices((all) => [{ no, date: TODAY, due: TODAY, customer, source: 'verkauf', items: [{ text, amount }], payments: [{ date, amount, how, lineId }], creditFor: amount < 0 ? target.code : undefined }, ...all])
    return no
  }

  /** One number per payout order: the bank line names it, so two orders to one person are told apart. */
  const payoutRef = () => `AZ-${TODAY.slice(0, 4)}-${String(payoutOrders.length + 1).padStart(4, '0')}`
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 3500) }
  const note = (lineId: string, by: string, text: string) => setLog((l) => ({ ...l, [lineId]: [{ at: TODAY, by, text }, ...(l[lineId] ?? [])] }))
  /** The list is newest first by booking date; an entry with an earlier date goes below the newer ones. */
  const dayKey = (d: string) => Number(d.slice(3, 5)) * 100 + Number(d.slice(0, 2))
  const addHistory = (id: string, e: Entry) => setHistory((h) => {
    const list = h[id] ?? []
    const at = list.findIndex((x) => dayKey(x.date) <= dayKey(e.date))
    return { ...h, [id]: at < 0 ? [...list, e] : [...list.slice(0, at), e, ...list.slice(at)] }
  })
  const ccName = (id: string) => costCenters.find((c) => c.id === id)?.name ?? '?'
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '?'
  const accountName = (id: string) => (id === AUSLAGE_ID ? 'Auslage' : accounts.find((a) => a.id === id)?.name ?? '?')
  const isLocked = (iso: string) => !!released[monthOf(iso)]
  /** A posting never lands in a released period: it goes to the first open month after it. */
  const postingDate = (iso: string) => {
    let d = iso
    while (released[monthOf(d)]) { const y = Number(d.slice(0, 4)), m = Number(d.slice(5, 7)); d = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01` }
    return d
  }

  const label = (t: Target): string => {
    if (t.kind === 'teilung') return `Aufgeteilt in ${t.parts.length} Teile: ${t.parts.map((p) => `${eur(p.amount)} ${label(p.target)}`).join(' · ')}`
    if (t.kind === 'zahlung' || t.kind === 'umbuchung' || t.kind === 'kredit') return t.label
    if (t.kind === 'konto') return `Betriebskonto ${members.find((m) => m.id === t.memberId)?.name}`
    if (t.kind === 'auslage') return `Auslage ${members.find((m) => m.id === t.memberId)?.name}: ${t.splits.length === 1 ? `${ccName(t.splits[0].costCenterId)} · ${catName(t.splits[0].categoryId)}` : t.splits.map((x) => `${ccName(x.costCenterId)} ${x.percent} %`).join(', ')}`
    if (t.splits.length === 1) return `${ccName(t.splits[0].costCenterId)} · ${catName(t.splits[0].categoryId)}`
    return `Aufgeteilt: ${t.splits.map((s) => `${ccName(s.costCenterId)} ${s.percent} %`).join(', ')}`
  }
  const kindOf = (t: Target) => (t.kind === 'konto' ? 'Betriebskonto' : t.kind === 'zahlung' ? 'Gutschein / Ticket' : t.kind === 'teilung' ? 'Aufgeteilt' : t.kind === 'umbuchung' ? 'Umbuchung' : t.kind === 'kredit' ? 'Kredit' : t.kind === 'auslage' ? 'Auslage' : 'Kostenstelle')
  const balanceOf = (accountId: string) => (accounts.find((a) => a.id === accountId)?.opening ?? 0) + lines.filter((l) => l.accountId === accountId).reduce((n, l) => n + l.amount, 0)

  /** A single target or every part of a split: what each part does (credit an account, pay a voucher or ticket, book on cost centers). */
  const partsOf = (t: Target, line: BankLine): { amount: number; target: SingleTarget; receiptId?: string; part?: number }[] =>
    t.kind === 'teilung' ? t.parts.map((p, i) => ({ ...p, part: p.part ?? i, amount: line.amount < 0 ? -p.amount : p.amount })) : [{ amount: line.amount, target: t }]

  const apply = (items: { lineId: string; target: Target }[]) => {
    // Each part keeps its number, so a later Storno finds it even when other parts are gone.
    const numbered = (t: Target): Target => (t.kind === 'teilung' ? { ...t, parts: t.parts.map((p, i) => ({ ...p, part: p.part ?? i })) } : t)
    setDone((d) => ({ ...d, ...Object.fromEntries(items.map((i) => [i.lineId, numbered(i.target)])) }))
    const work = items.flatMap((i) => { const line = lines.find((l) => l.id === i.lineId)!; return partsOf(i.target, line).map((p) => ({ ...p, line })) })
    const credits = work.flatMap((p) => (p.target.kind === 'konto' ? [{ memberId: p.target.memberId, amount: p.amount, line: p.line, part: p.part }] : []))
    setBalances((b) => {
      const n = { ...b }
      for (const c of credits) n[c.memberId] = (n[c.memberId] ?? 0) + c.amount
      return n
    })
    for (const c of credits) addHistory(c.memberId, { date: dmOf(c.line.date), text: `${c.amount < 0 ? 'Auszahlung per Überweisung' : 'Überweisung zugewiesen'}: ${c.line.text}`, amount: c.amount, source: { kind: 'bank', lineId: c.line.id, part: c.part } })
    // An outgoing transfer to a member carries out the open payout order it names; unrelated or ambiguous ones stay open.
    const paid = credits.filter((c) => c.amount < 0)
    if (paid.length) setPayoutOrders((os) => paid.reduce((all, c) => {
      const order = payoutOrderOf(c.line, c.amount, all, accounts, c.memberId)
      return order ? all.map((o) => (o === order ? { ...o, lineId: c.line.id } : o)) : all
    }, os))
    for (const p of work) {
      if (p.target.kind === 'zahlung') onPayment?.({ code: p.target.code, amount: p.amount, method: 'bank', date: dmOf(p.line.date), lineId: p.line.id, by: 'Finanzen', invoice: saleInvoice(p.target, p.amount, 'Überweisung', p.line.date, p.line.id) })
    }
    // Invoices named in a part are linked to the line, so the collective debit shows all of them.
    const linked = work.flatMap((p) => (p.receiptId ? [{ id: p.receiptId, lineId: p.line.id }] : []))
    if (linked.length > 0) {
      setReceipts((rs) => rs.map((r) => { const hit = linked.find((x) => x.id === r.id); return hit ? { ...r, lineId: hit.lineId, suggestion: undefined } : r }))
      for (const x of linked) dropExempt(x.lineId)
    }
  }

  const newId = (p: string) => `${p}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  /** A new line on an account that is booked at once (cash, transfer between accounts). */
  const post = (l: Omit<BankLine, 'id'>, target: Target) => {
    const id = newId('k')
    setLines((ls) => [{ ...l, id }, ...ls])
    setDone((d) => ({ ...d, [id]: target }))
    return id
  }

  const book = ({ memberId, receiptId, receipt, splits, text, own }: ExpenseBooking & { receiptId?: string; own?: ExpenseOwn }): string => {
      const date = postingDate(receipt.date)
      const lineId = newId('k')
      const rid = receiptId ?? newId('r')
      const who = members.find((m) => m.id === memberId)?.name ?? '?'
      const what = text?.trim() || `${receipt.supplier}${receipt.number ? ` ${receipt.number}` : ''}`
      const mine = { name: receipt.file, supplier: receipt.supplier, number: receipt.number || undefined, amount: receipt.amount, date: receipt.date, note: receipt.note, fuel: receipt.fuel, splits: undefined, paidBy: memberId, lineId, suggestion: undefined }
      if (own) setExempt((e) => ({ ...e, [lineId]: { reason: own.reason, by: own.doc.first?.by ?? who, at: own.doc.first?.at ?? dmOf(TODAY), own: { ...own.doc, date: receipt.date, amount: receipt.amount } } }))
      else setReceipts((rs) => (receiptId ? rs.map((r) => (r.id === receiptId ? { ...r, ...mine } : r)) : [{ id: rid, source: receipt.source ?? 'Upload', ...mine }, ...rs]))
      setLines((ls) => [{ id: lineId, date, text: `Auslage ${who}: ${what}`, amount: -receipt.amount, accountId: AUSLAGE_ID, needsReceipt: true }, ...ls])
      setDone((d) => ({ ...d, [lineId]: { kind: 'auslage', memberId, splits } }))
      setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) + receipt.amount }))
      addHistory(memberId, { date: dmOf(date), text: `Auslage: ${what}`, amount: receipt.amount, receiptId: own ? undefined : rid, source: { kind: 'auslage', lineId } })
      say(`Auslage gebucht: ${eur(receipt.amount)} · ${who} gutgeschrieben`)
      return rid
    }

  /** What a member is charged for jumps is income of the Sparte in the same step. */
  const postJump = (memberId: string, amount: number, text: string, date: string) => amount !== 0 && setInternal((all) => [{ id: newId('sj'), date, text, coding: [{ costCenterId: 'cc-sport', categoryId: JUMP_INCOME, amount }], source: { kind: 'sprung', memberId } }, ...all])
  const negative = (cs: Coding[]) => cs.map((c) => ({ ...c, amount: -c.amount }))

  return {
    numbers, cancelled, reopened, loans,
    accountRules, setAccountRules, reminders, statements, feePayments, dayReports, counts,
    closeDay: (c) => {
      const date = postingDate(c.date), dm = dmOf(c.date)
      const round = (n: number) => Math.round(n * 100) / 100
      const cashParts = c.lines.filter((l) => !l.ownLine && l.cash > 0 && !(c.settled && l.memberId))
      const total = round(cashParts.reduce((n, l) => n + l.cash, 0))
      const id = newId('ta'), number = `TA-${c.date}`
      let cashLineId: string | undefined, receiptId: string | undefined
      if (total > 0) {
        const parts = cashParts.map((l) => ({ amount: l.cash, target: l.memberId ? { kind: 'konto' as const, memberId: l.memberId } : { kind: 'buchung' as const, splits: [{ costCenterId: 'cc-tandem', categoryId: 'e-tandem', percent: 100 }] } }))
        cashLineId = post({ date, text: `Tageskasse Sprungtag ${dm}`, amount: total, accountId: CASH_ID, needsReceipt: true }, parts.length === 1 ? parts[0].target : { kind: 'teilung', parts })
        receiptId = newId('r')
        setReceipts((rs) => [{ id: receiptId!, name: `Tagesabschluss-${c.date}.pdf`, supplier: `Sprungtag ${dm}`, number, amount: total, date: c.date, source: 'Kassa', note: 'Tagesabschluss-Beleg', lineId: cashLineId }, ...rs])
      }
      for (const l of c.lines) {
        if (!l.memberId || c.settled) continue
        const m = l.memberId
        setBalances((b) => ({ ...b, [m]: (b[m] ?? 0) - l.price + l.cash }))
        addHistory(m, { date: dm, text: `Sprungtag ${dm}: ${l.what}`, amount: -l.price, source: { kind: 'sprungtag' } })
        postJump(m, l.price, `Sprungtag ${dm}: ${l.what}`, date)
        if (l.cash > 0) addHistory(m, { date: dm, text: `Einzahlung bar (Sprungtag ${dm})`, amount: l.cash, source: { kind: 'kassa', lineId: cashLineId } })
      }
      const report: DayReport = { id, number, dayId: c.dayId, date: c.date, aircraft: c.aircraft, flights: c.flights, jumps: c.jumps, by: c.by, at: TODAY, time: c.time, cashBefore: c.cashBefore, lines: c.lines, notFlown: c.notFlown, settled: c.settled, cashBookings: c.cashBookings && cashLineId ? [...c.cashBookings, { time: c.time, who: `Tageskasse Tandem-Gäste`, amount: total, lineId: cashLineId }] : c.cashBookings, cashLineId, receiptId }
      setDayReports((r) => [report, ...r])
      say(total > 0 ? `Tag abgeschlossen: ${eur(total)} in die Kassa gebucht, Tagesabschluss-Beleg ${number}` : `Tag abgeschlossen, Tagesabschluss-Beleg ${number}`)
      return report
    },
    countCash: ({ accountId, date, pieces, reason, by }) => {
      const counted = countedSum(pieces)
      const expected = Math.round(balanceOf(accountId) * 100) / 100
      const diff = Math.round((counted - expected) * 100) / 100
      let lineId: string | undefined
      if (diff !== 0) {
        lineId = newId('k')
        const lid = lineId
        setLines((ls) => [{ id: lid, date: postingDate(date), text: `Kassendifferenz bei Zählung am ${dmOf(date)}: Soll ${eur(expected)}, Ist ${eur(counted)}`, amount: diff, accountId, needsReceipt: true }, ...ls])
        setExempt((e) => ({ ...e, [lid]: { reason: `Kassendifferenz: ${reason ?? 'ohne Angabe'}`, by, at: dmOf(TODAY) } }))
      }
      setCounts((cs) => [{ id: newId('cnt'), accountId, date, by, expected, counted, pieces, reason, lineId }, ...cs])
      say(diff === 0 ? `${accountName(accountId)} gezählt: ${eur(counted)}, stimmt mit den Buchungen überein` : `${accountName(accountId)} gezählt: Differenz ${eur(diff)} gebucht, bitte einer Kostenstelle zuordnen`)
    },
    internal,
    postInternal: (p) => setInternal((all) => [{ ...p, date: postingDate(p.date) }, ...all.filter((x) => x.id !== p.id)]),
    reverseInternal: (id, reason) => setInternal((all) => {
      const p = all.find((x) => x.id === id)
      if (!p) return all
      const key = `${id}-${Date.now()}`
      const storno = { ...p, id: `${key}-st`, date: postingDate(TODAY), text: `Storno ${p.text}: ${reason}`, coding: p.coding.map((c) => ({ ...c, amount: -c.amount })) }
      return [storno, ...all.map((x) => (x.id === id ? { ...x, id: key } : x))]
    }),
    lines, done, balances, cash: balanceOf(CASH_ID), history, receipts, exempt, diffs, costCenters, categories, accounts, released, log, expenses, toast, label, kindOf, balanceOf, accountName, isLocked,
    codingOfLine: (l) => {
      // Bankspesen and a rounding paid on top go to their own cost center; the assignment codes the rest of the payment.
      const own = (diffs[l.id] ?? []).filter((d) => d.amount > 0 && d.costCenterId && d.categoryId)
      const extra = own.reduce((n, d) => n + d.amount, 0)
      const base = targetCoding(done[l.id], Math.round((Math.abs(l.amount) - extra) * 100) / 100)
      return done[l.id] ? [...base, ...own.map((d) => ({ costCenterId: d.costCenterId!, categoryId: d.categoryId!, amount: d.amount }))] : base
    },
    codingOfReceipt: (r) => {
      const t = r.lineId ? done[r.lineId] : undefined
      if (t) return targetCoding(t, r.amount, r.id)
      return (r.splits ?? []).map((s) => ({ costCenterId: s.costCenterId, categoryId: s.categoryId, amount: Math.round(r.amount * s.percent) / 100 }))
    },
    assign: (lineId, target) => {
      apply([{ lineId, target }])
      const line = lines.find((l) => l.id === lineId)!
      say(`Gebucht: ${eur(line.amount)} → ${label(target)}`)
    },
    assignMany: (items) => { apply(items); say(`${items.length} Zeilen gebucht`) },
    editLine: (lineId, p, by) => {
      const line = lines.find((l) => l.id === lineId)
      if (!line || isLocked(line.date)) return
      if (p.bookingText !== undefined && (p.bookingText.trim() || undefined) !== line.bookingText) {
        setLines((ls) => ls.map((l) => (l.id === lineId ? { ...l, bookingText: p.bookingText!.trim() || undefined } : l)))
        note(lineId, by, `Buchungstext geändert: ${p.bookingText.trim() || '(wie Bank)'}`)
      }
      const cur = done[lineId]
      if (p.splits && (cur?.kind === 'buchung' || cur?.kind === 'auslage') && JSON.stringify(cur.splits) !== JSON.stringify(p.splits)) {
        const next: Target = { ...cur, splits: p.splits }
        setDone((d) => ({ ...d, [lineId]: next }))
        note(lineId, by, `Kostenstelle geändert: ${label(cur)} → ${label(next)}`)
      }
      say('Buchung geändert')
    },
    addLine: (l) => {
      const date = postingDate(l.date)
      setLines((ls) => [{ id: newId('k'), date, text: l.text, amount: l.amount, accountId: l.accountId, needsReceipt: l.amount < 0 }, ...ls])
      say(`Buchung erfasst auf ${accountName(l.accountId)}${date !== l.date ? ` (im ersten offenen Monat, ${date.split('-').reverse().join('.')})` : ''}`)
    },
    transfer: (t) => {
      const date = postingDate(t.date)
      const text = t.text?.trim() || 'Umbuchung'
      post({ date, text: `${text} an ${accountName(t.to)}`, amount: -t.amount, accountId: t.from, needsReceipt: false }, { kind: 'umbuchung', accountId: t.to, label: `Umbuchung auf ${accountName(t.to)}` })
      post({ date, text: `${text} von ${accountName(t.from)}`, amount: t.amount, accountId: t.to, needsReceipt: false }, { kind: 'umbuchung', accountId: t.from, label: `Umbuchung von ${accountName(t.from)}` })
      say(`Umgebucht: ${eur(t.amount)} von ${accountName(t.from)} auf ${accountName(t.to)}`)
    },
    bookTransferLine: (lineId, accountId, counterId) => {
      const line = lines.find((l) => l.id === lineId)
      if (!line) return
      const out = line.amount < 0
      const cid = counterId ?? newId('k')
      if (!counterId) setLines((ls) => [{ id: cid, date: postingDate(line.date), text: `Gegenbuchung: ${line.bookingText ?? line.text}`, amount: -line.amount, accountId, needsReceipt: false }, ...ls])
      setDone((d) => ({
        ...d,
        [lineId]: { kind: 'umbuchung', accountId, lineId: cid, label: `Umbuchung ${out ? 'auf' : 'von'} ${accountName(accountId)}` },
        [cid]: { kind: 'umbuchung', accountId: line.accountId, lineId, label: `Umbuchung ${out ? 'von' : 'auf'} ${accountName(line.accountId)}` },
      }))
      say(`Umbuchung gebucht: ${eur(Math.abs(line.amount))} ${out ? 'von' : 'auf'} ${accountName(line.accountId)} ${out ? 'auf' : 'von'} ${accountName(accountId)}${counterId ? ', mit der Gegenbuchung verknüpft' : ', Gegenbuchung angelegt'}`)
    },
    settlePayout: ({ lineId, accountId, no, gross, by }) => {
      const line = lines.find((l) => l.id === lineId)
      if (!line) return
      const fee = Math.round((gross - line.amount) * 100) / 100
      const cid = newId('k'), fid = newId('kf'), date = postingDate(line.date)
      setLines((ls) => [...(fee > 0 ? [{ id: fid, date, text: `Gebühr ${accountName(accountId)} ${no}`, amount: -fee, accountId, needsReceipt: true }] : []), { id: cid, date, text: `Auszahlung ${no}`, amount: -line.amount, accountId, needsReceipt: false }, ...ls])
      setDone((d) => ({
        ...d,
        [lineId]: { kind: 'umbuchung', accountId, lineId: cid, label: `Umbuchung von ${accountName(accountId)}` },
        [cid]: { kind: 'umbuchung', accountId: line.accountId, lineId, label: `Umbuchung auf ${accountName(line.accountId)}` },
        ...(fee > 0 ? { [fid]: { kind: 'buchung' as const, splits: [{ costCenterId: 'cc-verein', categoryId: 'k-bank', percent: 100 }] } } : {}),
      }))
      if (fee > 0) setExempt((e) => ({ ...e, [fid]: { reason: STATEMENT, by, at: dmOf(TODAY) } }))
      say(`Auszahlung ${no} abgeglichen: ${eur(gross)} verkauft, ${eur(fee)} Gebühr, ${eur(line.amount)} auf der Bank`)
    },
    correctLine: (lineId, splits, reason, by) => {
      const line = lines.find((l) => l.id === lineId), cur = done[lineId]
      if (!line || cur?.kind !== 'buchung') return
      const date = postingDate(TODAY), what = `${numbers[lineId]} ${line.bookingText ?? line.text}`
      const id = newId('kor'), abs = Math.abs(line.amount)
      const old = cancelled[lineId] ? internal.filter((p) => p.source.kind === 'korrektur' && p.source.lineId === lineId && p.id.endsWith('-neu'))[0]?.coding ?? targetCoding(cur, abs) : targetCoding(cur, abs)
      setInternal((all) => [
        { id: `${id}-neu`, date, text: `Neu gebucht ${what}`, coding: targetCoding({ kind: 'buchung', splits }, abs), source: { kind: 'korrektur', lineId } },
        { id: `${id}-st`, date, text: `Storno ${what}: ${reason}`, coding: negative(old), source: { kind: 'korrektur', lineId } }, ...all])
      setCancelled((c) => ({ ...c, [lineId]: { reason, by, at: TODAY } }))
      note(lineId, by, `Storno und neu gebucht im ${dmOf(date).slice(3, 5)}/${date.slice(0, 4)}: ${label({ kind: 'buchung', splits })} (${reason})`)
      say(`Storniert und neu gebucht auf ${label({ kind: 'buchung', splits })}`)
    },
    payPart: (receiptId, lineId, by) => {
      const line = lines.find((l) => l.id === lineId), r = receipts.find((x) => x.id === receiptId)
      if (!line || !r) return
      setReceipts((rs) => rs.map((x) => (x.id === receiptId ? { ...x, suggestion: undefined, parts: [...(x.parts ?? []), { lineId, amount: Math.abs(line.amount) }] } : x)))
      dropExempt(lineId)
      note(lineId, by, `Teilzahlung zu ${r.supplier} ${r.number ?? ''}`.trim())
      say(`Teilzahlung ${eur(Math.abs(line.amount))} zu ${r.supplier} gebucht`)
    },
    addLoan: (l) => { setLoans((all) => [...all, { ...l, id: newId('loan') }]); say(`Kredit angelegt: ${l.lender}`) },
    payLoan: (lineId, loanId, interest) => {
      const line = lines.find((l) => l.id === lineId), loan = loans.find((l) => l.id === loanId)
      if (!line || !loan) return
      const principal = Math.round((Math.abs(line.amount) - interest) * 100) / 100
      const cost: SingleTarget = { kind: 'buchung', splits: [{ costCenterId: loan.costCenterId, categoryId: 'k-zins', percent: 100 }] }
      const debt: SingleTarget = { kind: 'kredit', loanId, label: `Tilgung ${loan.purpose}` }
      setDone((d) => ({ ...d, [lineId]: interest > 0 ? { kind: 'teilung', parts: [{ amount: principal, target: debt }, { amount: interest, target: cost }] } : debt }))
      setExempt((e) => ({ ...e, [lineId]: { reason: STATEMENT, by: 'Kreditvertrag', at: dmOf(TODAY) } }))
      setLoans((all) => all.map((l) => (l.id === loanId ? { ...l, paid: [{ date: line.date, principal, interest, lineId }, ...l.paid] } : l)))
      say(`Kreditrate gebucht: ${eur(principal)} Tilgung, ${eur(interest)} Zinsen`)
    },
    notify: (m) => say(m),
    addAccount: (a) => { setAccounts((x) => [...x, { ...a, id: newId('acc') }]); say(`Konto angelegt: ${a.name}`) },
    patchAccount: (id, p) => setAccounts((x) => x.map((a) => (a.id === id ? { ...a, ...p } : a))),
    release: (month, by) => {
      // In order only: an earlier open month with bookings comes first.
      if (released[month] || lines.some((l) => monthOf(l.date) < month && !released[monthOf(l.date)])) return
      setReleased((r) => ({ ...r, [month]: { by, at: TODAY } })); say('Zeitraum freigegeben, die Buchungen sind gesperrt')
    },
    reopen: (month, by, reason) => {
      const was = released[month]
      setReopened((r) => [{ month, by, at: TODAY, reason }, ...r])
      setReleased((r) => { const { [month]: _gone, ...rest } = r; return rest })
      for (const l of lines.filter((x) => monthOf(x.date) === month)) note(l.id, by, `Monat wieder geöffnet: ${reason}${was ? ` (war von ${was.by} am ${was.at.split('-').reverse().join('.')} freigegeben)` : ''}`)
      say('Freigabe aufgehoben, die Buchungen sind wieder offen')
    },
    payout: ({ memberId, amount, accountId, text, date = TODAY }) => {
      const when = postingDate(date)
      const who = members.find((m) => m.id === memberId)?.name
      setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) - amount }))
      const lineId = post({ date: when, text: `${text}: ${who}`, amount: -amount, accountId, needsReceipt: false }, { kind: 'konto', memberId })
      addHistory(memberId, { date: dmOf(when), text, amount: -amount, source: { kind: accountId === CASH_ID ? 'kassa' : 'bank', lineId } })
      say(`Guthaben ausgezahlt: ${eur(amount)} an ${who} (${accountName(accountId)})`)
      return lineId
    },
    payoutOrders,
    orderPayout: (o) => {
      const who = members.find((m) => m.id === o.memberId)?.name ?? ''
      const order: PayoutOrder = { ...o, id: newId('po'), ref: payoutRef(), at: TODAY }
      setPayoutOrders((os) => [order, ...os])
      say(`Zahlungsauftrag angelegt: ${eur(o.amount)} an ${who}. Bitte im Online-Banking freigeben.`)
      return order
    },
    pendingPayout: (memberId) => payoutOrders.filter((o) => o.memberId === memberId && !o.lineId).reduce((n, o) => n + o.amount, 0),
    cashDeposit: (memberId, amount, text, date = TODAY, via = 'bar') => {
      const booking = text?.trim() || `Einzahlung ${via}`
      const when = postingDate(date)
      setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) + amount }))
      const lineId = post({ date: when, text: `${booking}: ${members.find((m) => m.id === memberId)?.name}`, amount, accountId: via === 'karte' ? CARD_ID : CASH_ID, needsReceipt: false }, { kind: 'konto', memberId })
      addHistory(memberId, { date: dmOf(when), text: booking, amount, source: { kind: via === 'karte' ? 'karte' : 'kassa', lineId } })
      say(`${via === 'karte' ? 'Mit Karte' : 'Bar'} eingezahlt${when === TODAY ? '' : ` (${dmOf(when)})`}: ${eur(amount)} auf Betriebskonto ${members.find((m) => m.id === memberId)?.name}`)
      return lineId
    },
    charge: (memberId, amount, text, source = 'flug') => {
      setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) - amount }))
      addHistory(memberId, { date: dmOf(TODAY), text, amount: -amount, source: { kind: source } })
      if (source === 'sprungtag') postJump(memberId, amount, text, postingDate(TODAY))
    },
    storno: (memberId, index, reason) => {
      const e = history[memberId]?.[index]
      if (!e || e.reversed || e.storno) return
      if (e.source?.kind === 'kassa' && e.amount > 0 && balanceOf(CASH_ID) < e.amount - 0.004) return say(`Storno nicht möglich: In der Kassa sind nur ${eur(balanceOf(CASH_ID))}`)
      const why = reason?.trim() ? ` (${reason.trim()})` : ''
      const who = members.find((m) => m.id === memberId)?.name
      setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) - e.amount }))
      setHistory((h) => ({ ...h, [memberId]: [{ date: dmOf(TODAY), text: `Storno: ${e.text}${why}`, amount: -e.amount, storno: true, source: e.source }, ...h[memberId].map((x, i) => (i === index ? { ...x, reversed: true } : x))] }))
      const src = e.source
      if (src?.kind === 'sprungtag') postJump(memberId, e.amount, `Storno: ${e.text}${why}`, postingDate(TODAY))
      if (src?.kind === 'kassa' && src.lineId) {
        post({ date: postingDate(TODAY), text: `Storno Einzahlung bar: ${who}${why}`, amount: -e.amount, accountId: CASH_ID, needsReceipt: false }, { kind: 'konto', memberId })
        say(`Storno gebucht: ${eur(-e.amount)}, auch in der Kassa`)
      } else if (src?.kind === 'bank' && src.lineId && done[src.lineId]?.kind === 'konto') {
        const lineId = src.lineId
        setDone((d) => { const { [lineId]: _gone, ...rest } = d; return rest })
        // The payout order this line carried out is open again (its credit reserved), unlike orders done by other lines.
        setPayoutOrders((os) => os.map((o) => (o.lineId === lineId && o.memberId === memberId ? { ...o, lineId: undefined } : o)))
        say(`Storno gebucht: ${eur(-e.amount)}, die Bankzeile ist wieder offen`)
      } else if (src?.kind === 'bank' && src.lineId && done[src.lineId]?.kind === 'teilung') {
        // Only this part is taken back: it becomes an open line of its own, the other parts keep their booking.
        const lineId = src.lineId, t = done[lineId], line = lines.find((l) => l.id === lineId)
        const k = t.kind === 'teilung' ? t.parts.findIndex((p, i) => p.target.kind === 'konto' && p.target.memberId === memberId && Math.abs(p.amount - Math.abs(e.amount)) < 0.005 && (src.part === undefined || (p.part ?? i) === src.part)) : -1
        if (t.kind !== 'teilung' || k < 0 || !line) return say(`Storno gebucht: ${eur(-e.amount)}`)
        const left = t.parts.filter((_, i) => i !== k), taken = t.parts[k], openId = newId('st')
        const rest = Math.round((line.amount - e.amount) * 100) / 100
        setLines((ls) => ls.flatMap((l) => (l.id === lineId ? [{ ...l, amount: rest }, { ...l, id: openId, amount: e.amount, suggestion: undefined }] : [l])))
        // The receipt of this part goes with its money, unless another part names it too; those of the other parts stay linked to the line.
        if (taken.receiptId && !left.some((p) => p.receiptId === taken.receiptId)) setReceipts((rs) => rs.map((r) => (r.id === taken.receiptId && r.lineId === lineId ? { ...r, lineId: openId } : r)))
        setDone((d) => ({ ...d, [lineId]: left.length === 1 ? left[0].target : { kind: 'teilung', parts: left } }))
        const order = payoutOrders.find((o) => o.lineId === lineId && o.memberId === memberId && Math.abs(o.amount + e.amount) < 0.005)
        if (order) setPayoutOrders((os) => os.map((o) => (o.id === order.id ? { ...o, lineId: undefined } : o)))
        say(`Storno gebucht: ${eur(-e.amount)}, dieser Teil der Bankzeile ist wieder offen`)
      } else say(`Storno gebucht: ${eur(-e.amount)}`)
    },
    remind: (ids, by) => {
      setReminders((r) => ({ ...r, ...Object.fromEntries(ids.map((id) => [id, { at: TODAY, by, count: (r[id]?.count ?? 0) + 1 }])) }))
      say(`${ids.length} Zahlungserinnerung(en) gesendet`)
    },
    setStatement: (month, state, by) => {
      setStatements((x) => ({ ...x, [month]: { state, ...(state === 'versendet' ? { at: TODAY, by } : {}) } }))
      if (state === 'versendet') say('Monatsrechnungen freigegeben und gesendet')
    },
    payFee: ({ feeId, person, invoice, amount, method, lineId, dateIso }) => {
      const target: Target = { kind: 'buchung', splits: [{ costCenterId: 'cc-verein', categoryId: 'e-fees', percent: 100 }] }
      let id = lineId
      if (method === 'bar') id = post({ date: postingDate(dateIso), text: `Mitgliedsbeitrag bar: ${person}${invoice ? ` ${invoice}` : ''}`, amount, accountId: CASH_ID, needsReceipt: false }, target)
      else if (id) apply([{ lineId: id, target }])
      if (!id) return
      setFeePayments((x) => ({ ...x, [feeId]: { method, lineId: id!, at: dateIso } }))
      say(`Beitrag bezahlt: ${eur(amount)} · ${person}${method === 'bar' ? ' (Kassa gebucht)' : ''}`)
    },
    correctCash: ({ amount, text, reason, date, by }) => {
      const id = post({ date: postingDate(date), text, amount, accountId: CASH_ID, needsReceipt: true }, { kind: 'buchung', splits: [{ costCenterId: 'cc-tandem', categoryId: 'e-tandem', percent: 100 }] })
      setExempt((e) => ({ ...e, [id]: { reason: `Korrektur Tagesabschluss: ${reason}`, by, at: dmOf(TODAY) } }))
    },
    bookCash: (target, amount, dateIso, by, method = 'cash') => {
      const date = postingDate(dateIso)
      const how = method === 'card' ? 'Karte' : 'Bar'
      const id = post({ date, text: `${how} ${amount > 0 ? 'eingegangen' : 'ausgezahlt'}: ${target.label}`, amount, accountId: method === 'card' ? CARD_ID : CASH_ID, needsReceipt: false }, target)
      const invoice = saleInvoice(target, amount, how, date, id)
      onPayment?.({ code: target.code, amount, method, date: dmOf(date), lineId: id, by, invoice })
      say(`${how} ${amount > 0 ? 'gebucht' : 'erstattet'}: ${eur(Math.abs(amount))} · ${target.label}`)
    },
    postSale: ({ code, amount, categoryId, text, date = TODAY }) => setInternal((all) => [{ id: newId('sale'), date: postingDate(date), text, coding: [{ costCenterId: 'cc-tandem', categoryId, amount }], source: { kind: 'verkauf', code } }, ...all]),
    invoices,
    addInvoice: (i) => { const no = nextNo(); setInvoices((all) => [{ ...i, no, payments: [] }, ...all]); say(`Rechnung ${no} erstellt und an ${i.email || i.customer} gesendet`); return no },
    payInvoice: ({ no, amount, method, lineId, date }) => {
      const inv = invoices.find((i) => i.no === no)
      if (!inv) return
      const total = outTotal(inv)
      // The income is coded like the items of the invoice, each with its share.
      const splits: Split[] = inv.items.map((x) => ({ costCenterId: x.costCenterId ?? 'cc-verein', categoryId: x.categoryId ?? 'e-ticket', percent: Math.round((x.amount / total) * 10000) / 100 }))
      const target: Target = { kind: 'buchung', splits }
      const how = method === 'bank' ? 'Überweisung' : method === 'card' ? 'Karte' : 'Bar'
      let id = lineId
      if (method !== 'bank') id = post({ date: postingDate(date), text: `${how} eingegangen: ${no} ${inv.customer}`, amount, accountId: method === 'card' ? CARD_ID : CASH_ID, needsReceipt: false }, target)
      else if (id) apply([{ lineId: id, target }])
      setInvoices((all) => all.map((i) => (i.no === no ? { ...i, payments: [...i.payments, { date, amount, how, lineId: id }] } : i)))
      const left = Math.round((outOpen(inv) - amount) * 100) / 100
      say(left > 0 ? `${eur(amount)} zu ${no} gebucht, offen bleiben ${eur(left)}` : `${no} ist bezahlt`)
    },
    cancelInvoice: (no, reason) => {
      const inv = invoices.find((i) => i.no === no)
      if (!inv || inv.cancelledBy || inv.creditFor) return
      const credit = nextNo()
      setInvoices((all) => [{ ...inv, no: credit, date: TODAY, due: TODAY, payments: [], creditFor: no, reason, items: inv.items.map((x) => ({ ...x, amount: -x.amount })) }, ...all.map((i) => (i.no === no ? { ...i, cancelledBy: credit, reason } : i))])
      say(`${no} storniert mit Gutschrift ${credit}`)
    },
    linkReceipt: (receiptId, lineId) => {
      setReceipts((rs) => rs.map((r) => (r.id === receiptId ? { ...r, lineId, suggestion: undefined } : r)))
      dropExempt(lineId)
      say('Beleg zugeordnet')
    },
    setLineReceipts: (lineId, ids, by, nextDiffs) => {
      const before = receipts.filter((r) => r.lineId === lineId)
      const added = ids.filter((id) => !before.some((r) => r.id === id))
      const removed = before.filter((r) => !ids.includes(r.id))
      const oldDiffs = diffs[lineId] ?? []
      const newDiffs = ids.length === 0 ? [] : nextDiffs ?? oldDiffs
      const diffText = (d: LineDiff) => `${DIFF_LABEL[d.kind]} ${eur(d.amount)} (${d.reason})`
      const diffChange = JSON.stringify(oldDiffs) !== JSON.stringify(newDiffs)
      if (diffChange) setDiffs((x) => ({ ...x, [lineId]: newDiffs }))
      if (diffChange) note(lineId, by, newDiffs.length ? `Differenzposten: ${newDiffs.map(diffText).join(', ')}` : 'Differenzposten entfernt')
      if (added.length === 0 && removed.length === 0) { if (diffChange) say('Belege der Buchung gespeichert'); return }
      setReceipts((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, lineId, suggestion: undefined } : r.lineId === lineId ? { ...r, lineId: undefined } : r.parts?.some((p) => p.lineId === lineId) ? { ...r, parts: r.parts.filter((p) => p.lineId !== lineId) } : r)))
      if (ids.length > 0) dropExempt(lineId)
      const name = (id: string) => { const r = receipts.find((x) => x.id === id); return r ? `${r.supplier}${r.number ? ` ${r.number}` : ''}` : id }
      note(lineId, by, [added.length ? `zugeordnet: ${added.map(name).join(', ')}` : '', removed.length ? `gelöst: ${removed.map((r) => name(r.id)).join(', ')}` : ''].filter(Boolean).join(' · '))
      say(ids.length ? 'Belege der Buchung gespeichert' : 'Rechnungen von der Buchung gelöst')
    },
    unlinkReceipt: (receiptId) => { setReceipts((rs) => rs.map((r) => (r.id === receiptId ? { ...r, lineId: undefined } : r))); say('Rechnung von der Buchung gelöst') },
    markNoReceipt: (lineId, reason, by) => { setExempt((e) => ({ ...e, [lineId]: { reason, by, at: dmOf(TODAY) } })); say('Ohne Beleg gebucht: als Ausnahme vermerkt') },
    markOwnReceipt: (lineId, reason, by, own) => { setExempt((e) => ({ ...e, [lineId]: { reason, by, at: dmOf(TODAY), own } })); say(`Eigenbeleg ${own.no} erstellt${own.needsSecond ? ': zweite Unterschrift fehlt' : ''}`) },
    clearNoReceipt: (lineId) => dropExempt(lineId),
    ownLimit, setOwnLimit,
    signOwnReceipt: (lineId, by, time) => {
      setExempt((e) => { const x = e[lineId]; return x?.own ? { ...e, [lineId]: { ...x, own: { ...x.own, second: { by, at: dmOf(TODAY), time } } } } : e })
      say(`Eigenbeleg unterschrieben von ${by}`)
    },
    createReceipt: (r) => {
      const id = newId('r')
      let lineId = r.lineId
      if (r.cashAccountId && !lineId) {
        const text = `Barausgabe: ${r.supplier}${r.number ? ` ${r.number}` : ''}`
        const l = { date: postingDate(r.date), text, amount: -r.amount, accountId: r.cashAccountId, needsReceipt: true }
        if (r.splits) lineId = post(l, { kind: 'buchung', splits: r.splits })
        else { lineId = newId('k'); setLines((ls) => [{ ...l, id: lineId! }, ...ls]) }
      }
      setReceipts((rs) => [{ id, name: r.file, supplier: r.supplier, number: r.number || undefined, amount: r.amount, date: r.date, source: r.source ?? 'Upload', note: r.note, lineId, splits: r.splits, fuel: r.fuel, due: r.due, outgoing: r.outgoing }, ...rs])
      dropExempt(lineId)
      say(r.cashAccountId ? `Beleg erstellt und aus ${accountName(r.cashAccountId)} bezahlt: ${eur(-r.amount)}` : `Beleg erstellt: ${r.supplier}${r.number ? ` ${r.number}` : ''}`)
      return id
    },
    bookExpense: book,
    expenseOf: (receiptId) => expenses.find((x) => x.receiptId === receiptId),
    submitExpense: ({ memberId, receipt, description, suggested, origin, own }) => {
      const rid = own ? '' : newId('r')
      if (!own) setReceipts((rs) => [{ id: rid, name: receipt.file, supplier: receipt.supplier, number: receipt.number || undefined, amount: receipt.amount, date: receipt.date, source: receipt.source ?? 'Upload', fuel: receipt.fuel, paidBy: memberId, note: description }, ...rs])
      setExpenses((x) => [{ id: newId('x'), memberId, receiptId: rid, description, submitted: TODAY, status: 'offen', origin, suggested, own }, ...x])
      say(`Auslage eingereicht: ${eur(receipt.amount)}. Der Kassier prüft sie, danach wird sie gutgeschrieben.`)
      return rid
    },
    approveExpense: (id, e, by, via) => {
      const x = expenses.find((r) => r.id === id)
      if (!x || x.status !== 'offen') return
      const { memberId } = e
      const second = e.countersign ? { by, at: dmOf(TODAY), time: new Date().toTimeString().slice(0, 5) } : undefined
      book({ ...e, receiptId: x.receiptId || undefined, own: x.own && { ...x.own, doc: { ...x.own.doc, second } } })
      setExpenses((all) => all.map((r) => (r.id === id ? { ...r, memberId, description: e.text?.trim() || r.description, changedFrom: memberId !== x.memberId ? x.memberId : undefined, status: 'gutgeschrieben', paidVia: via, decidedBy: by } : r)))
      const who = members.find((m) => m.id === memberId)?.name ?? '', amount = e.receipt.amount
      if (via === 'bar') {
        const date = postingDate(TODAY)
        const lineId = post({ date, text: `Auslage bar erstattet: ${who}`, amount: -amount, accountId: CASH_ID, needsReceipt: false }, { kind: 'konto', memberId })
        setBalances((b) => ({ ...b, [memberId]: (b[memberId] ?? 0) - amount }))
        addHistory(memberId, { date: dmOf(date), text: 'Auslage bar erstattet', amount: -amount, source: { kind: 'kassa', lineId } })
        say(`Auslage gebucht, ${eur(amount)} bar an ${who}`)
      }
      if (via === 'bank') {
        setPayoutOrders((os) => [{ id: newId('po'), memberId, amount, iban: ibanOf(memberId), reason: 'Auslage', ref: payoutRef(), by, at: TODAY }, ...os])
        say(`Auslage gebucht, Überweisung über ${eur(amount)} an ${who} vorbereitet`)
      }
    },
    askExpense: (id, question, by) => {
      setExpenses((all) => all.map((e) => (e.id === id ? { ...e, status: 'rueckfrage', question, answer: undefined, decidedBy: by } : e)))
      say('Rückfrage gesendet')
    },
    answerExpense: (id, answer) => setExpenses((all) => all.map((e) => (e.id === id ? { ...e, status: 'offen', answer } : e))),
    cancelExpense: (lineId, reason, by) => {
      const line = lines.find((l) => l.id === lineId), t = done[lineId]
      if (!line || t?.kind !== 'auslage' || cancelled[lineId]) return
      const amount = Math.abs(line.amount), date = postingDate(TODAY)
      setInternal((all) => [{ id: newId('kor'), date, text: `Storno ${numbers[lineId]} ${line.text}: ${reason}`, coding: negative(targetCoding(t, amount)), source: { kind: 'korrektur', lineId } }, ...all])
      setBalances((b) => ({ ...b, [t.memberId]: (b[t.memberId] ?? 0) - amount }))
      addHistory(t.memberId, { date: dmOf(date), text: `Storno ${line.text.replace(/^Auslage [^:]+: /, 'Auslage: ')} (${reason})`, amount: -amount, storno: true, source: { kind: 'auslage', lineId } })
      setCancelled((c) => ({ ...c, [lineId]: { reason, by, at: TODAY } }))
      const rid = receipts.find((r) => r.lineId === lineId)?.id
      setExpenses((all) => all.map((e) => (rid && e.receiptId === rid ? { ...e, status: 'storniert', rejectReason: reason, decidedBy: by } : e)))
      note(lineId, by, `Storniert: ${reason}`)
      say(`Auslage storniert: ${eur(amount)} zurückgebucht`)
    },
    rejectExpense: (id, reason, by) => {
      setExpenses((all) => all.map((e) => (e.id === id ? { ...e, status: 'abgelehnt', rejectReason: reason, decidedBy: by } : e)))
      say('Auslage abgelehnt, das Mitglied sieht den Grund')
    },
    patchReceipt: (id, p) => setReceipts((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r))),
    createCashLine: (receiptId) => {
      const r = receipts.find((x) => x.id === receiptId)!
      const id = newId('k')
      setLines((ls) => [{ id, date: postingDate(r.date), text: `Barausgabe: ${r.supplier}`, amount: -r.amount, accountId: CASH_ID, needsReceipt: true }, ...ls])
      setReceipts((rs) => rs.map((x) => (x.id === receiptId ? { ...x, lineId: id } : x)))
      say(`Kassa-Buchung angelegt: ${eur(-r.amount)}. Jetzt noch Kostenstelle wählen.`)
    },
    addCostCenter: (name, kind) => setCostCenters((c) => [...c, { id: newId('cc'), name, kind }]),
    addCategory: (name, type, fixed) => setCategories((c) => [...c, { id: newId('cat'), name, type, fixed }]),
    patchCostCenter: (id, p) => setCostCenters((c) => c.map((x) => (x.id === id ? { ...x, ...p } : x))),
    patchCategory: (id, p) => setCategories((c) => c.map((x) => (x.id === id ? { ...x, ...p } : x))),
  }
}
