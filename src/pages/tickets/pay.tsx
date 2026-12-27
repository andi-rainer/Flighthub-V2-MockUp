import clsx from 'clsx'
import { Link } from 'react-router-dom'
import { CARD_ID, CASH_ID, eur } from '../../data'
import { TODAY_ISO, useApp } from '../../state'
import { Badge } from '../../ui'
import { dmy } from '../manifest/data'
import type { PaymentTarget } from '../finance/ledger'
import { cashLack } from '../finance/parts'
import { Field, field } from './parts'

export type PayMode = 'cash' | 'card' | 'bank' | 'open'
/** How a payment reaches Finanzen: cash or card with its day, a bank transfer that is already there, or still open. `part`: less than the whole amount. */
export interface PayChoice { mode: PayMode; date: string; lineId: string; part?: string }
export const NEW_PAY: PayChoice = { mode: 'cash', date: TODAY_ISO, lineId: '' }

/** What is paid now: the whole amount or the part that was typed. */
export const payAmount = (c: PayChoice, amount: number) => (c.part === undefined ? amount : Math.round(Number(c.part.replace(',', '.')) * 100) / 100)
/** A cash refund needs the money in the Kassa. */
export const useCashOut = (c: PayChoice, amount: number, dir: 'in' | 'out') => {
  const { ledger } = useApp()
  return dir === 'in' || c.mode !== 'cash' || !cashLack(ledger, CASH_ID, payAmount(c, amount))
}
export const payReady = (c: PayChoice, amount = Infinity) => {
  if (c.mode === 'open') return true
  if (c.mode === 'bank') return !!c.lineId
  const n = payAmount(c, amount)
  return !!c.date && c.date <= TODAY_ISO && n > 0 && n <= amount
}
/** Text of the confirm button: the amount is part of it, the booking is not done before it is clicked. */
export const payConfirm = (c: PayChoice, amount: number, dir: 'in' | 'out' = 'in') =>
  c.mode === 'cash' ? `${dir === 'in' ? 'Bar buchen' : 'Bar auszahlen'} · ${eur(payAmount(c, amount))}` : c.mode === 'card' ? `${dir === 'in' ? 'Kartenzahlung buchen' : 'Auf die Karte erstatten'} · ${eur(payAmount(c, amount))}` : c.mode === 'bank' ? 'Überweisung zuweisen' : 'Ausstellen'

/** Books the money into Finanzen: a posting on the Kassa or the card terminal, or the chosen bank line assigned to the voucher or ticket. */
export function useBookPayment() {
  const { ledger } = useApp()
  return (target: PaymentTarget, amount: number, c: PayChoice, by: string, dir: 'in' | 'out' = 'in') => {
    const n = payAmount(c, amount)
    if (c.mode === 'cash' || c.mode === 'card') ledger.bookCash(target, dir === 'in' ? n : -n, c.date, by, c.mode)
    else if (c.mode === 'bank') ledger.assign(c.lineId, target)
  }
}

const LABEL = {
  in: { cash: 'Bar', card: 'Karte am Terminal', bank: 'Überweisung, schon eingegangen', open: 'Zahlung offen', date: 'Eingegangen am' },
  out: { cash: 'Bar ausgezahlt', card: 'Auf die Karte erstattet', bank: 'Überweisung ausgeführt', open: '', date: 'Ausgezahlt am' },
}

/**
 * The way a payment is recorded. A transfer must exist in Finanzen > Bank, it is assigned from there. Cash and card: the staff at the
 * manifest books today; Kassier and Obmann also earlier days, as long as the month is open. What the booking does is shown before it is confirmed.
 */
export function PaymentFields({ value, onChange, amount, dir = 'in', allowOpen = false, hint = '', allowPart = false, what }: { allowPart?: boolean; /** "Gutschein GS-1045": named in the summary. */ what?: string; value: PayChoice; onChange: (c: PayChoice) => void; amount: number; dir?: 'in' | 'out'; allowOpen?: boolean; hint?: string }) {
  const { ledger, can } = useApp()
  const t = LABEL[dir]
  const back = can('billing.bank.manage')
  const direct = value.mode === 'cash' || value.mode === 'card'
  const noCash = dir === 'out' ? cashLack(ledger, CASH_ID, amount) : null
  const now = payAmount(value, amount), sign = dir === 'in' ? 1 : -1
  const accountId = value.mode === 'card' ? CARD_ID : CASH_ID
  const rest = Math.round((amount - now) * 100) / 100
  const lines = ledger.lines
    .filter((l) => !ledger.done[l.id] && ledger.accounts.find((a) => a.id === l.accountId)?.kind === 'bank' && (dir === 'in' ? l.amount > 0 : l.amount < 0))
    .sort((a, b) => Number(Math.abs(b.amount) === amount) - Number(Math.abs(a.amount) === amount))
  const modes: PayMode[] = allowOpen ? ['cash', 'card', 'bank', 'open'] : ['cash', 'card', 'bank']
  return (
    <div className="space-y-3">
      <Field label={dir === 'in' ? 'Zahlung' : 'Auszahlung'}>
        <select aria-label="Zahlungsart" value={value.mode} onChange={(e) => onChange({ ...NEW_PAY, mode: e.target.value as PayMode })} className={`${field} w-full`}>
          {modes.map((m) => <option key={m} value={m} disabled={m === 'cash' && !!noCash}>{t[m]}</option>)}
        </select>
        {noCash && value.mode === 'cash' && <span className="mt-1 block text-xs text-bad">{noCash}</span>}
      </Field>
      {direct && (allowPart || back) && (
        <div className="flex flex-wrap gap-3">
          {allowPart && <Field label="Betrag (€)"><input aria-label="Betrag" inputMode="decimal" value={value.part ?? String(amount).replace('.', ',')} onChange={(e) => onChange({ ...value, part: e.target.value.replace(/[^\d,.]/g, '') })} className={`${field} w-28 text-right tabular-nums`} /></Field>}
          {back && <Field label={t.date}><input type="date" aria-label={t.date} max={TODAY_ISO} value={value.date} onChange={(e) => onChange({ ...value, date: e.target.value })} className={field} />{ledger.isLocked(value.date) && <span className="mt-1 block text-xs text-bad">Dieser Monat ist abgeschlossen</span>}</Field>}
        </div>
      )}
      {direct && now > 0 && (
        <dl className="space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-muted">{ledger.accountName(accountId)}, {dmy(value.date)}</dt><dd className="tabular-nums">{eur(ledger.balanceOf(accountId))} → <b className="font-semibold">{eur(ledger.balanceOf(accountId) + sign * now)}</b></dd></div>
          {what && dir === 'in' && <div className="flex justify-between gap-3"><dt className="text-muted">{what}</dt><dd>{rest > 0 ? `offen bleiben ${eur(rest)}` : 'ist danach bezahlt'}</dd></div>}
        </dl>
      )}
      {value.mode === 'bank' && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted"><span>Offene Überweisungen in Finanzen</span><Link to="/finanzen?tab=bank" className="text-brand hover:underline">Bank öffnen</Link></div>
          {lines.map((l) => {
            const fits = allowPart ? Math.abs(l.amount) <= amount : Math.abs(l.amount) === amount
            return (
              <label key={l.id} className={clsx('flex items-center gap-3 rounded-lg border px-3 py-2 text-sm', fits ? 'cursor-pointer hover:bg-slate-50' : 'opacity-50', value.lineId === l.id ? 'border-brand bg-slate-50' : 'border-line')}>
                <input type="radio" name="bank-line" disabled={!fits} checked={value.lineId === l.id} onChange={() => onChange({ ...value, lineId: l.id })} />
                <span className="min-w-0 flex-1"><span className="block truncate">{l.text}</span><span className="text-xs text-muted">{dmy(l.date)}</span></span>
                {fits && hint && l.text.toLowerCase().includes(hint.toLowerCase()) && <Badge tone="ok">passt</Badge>}
                {!fits && <Badge>Betrag weicht ab</Badge>}{fits && Math.abs(l.amount) < amount && <Badge tone="warn">Teilzahlung</Badge>}
                <span className="font-medium tabular-nums">{eur(l.amount)}</span>
              </label>
            )
          })}
          {lines.length === 0 && <p className="rounded-lg border border-dashed border-line px-3 py-3 text-sm text-muted">Keine offene Überweisung in Finanzen.</p>}
        </div>
      )}
    </div>
  )
}
