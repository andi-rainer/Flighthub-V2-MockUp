import { useState } from 'react'
import { Link } from 'react-router-dom'
import { eur } from '../../data'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Badge, Button, Row, Section, Segmented } from '../../ui'
import { dayName, dmy, windowLabel } from '../manifest/data'
import { NO_SLOT, SlotPicker, useManifestSync, type Slot } from './book'
import { addMonths, canWithdraw, daysLeft, expiresSoon, fullName, isExpired, isUsable, openAmount, PAY_NAME, refundOpen, termsOn, VOUCHER_STATUS, type Voucher } from './data'
import { NEW_PAY, payConfirm, PaymentFields, payReady, useBookPayment, useCashOut, type PayChoice } from './pay'
import { payTarget } from './payments'
import { ActionPanel, DetailShell, Field, field, newLog, ReasonField, useActor } from './parts'

export type VoucherAction = 'redeem' | 'decide' | 'extend' | 'pay' | 'topup' | 'mail' | 'cancel' | 'refund' | 'writeoff'
const perm = 'vouchers.manage'
const input = `${field} w-full`

/** Everything about one voucher: the facts, the dates, all actions and its history. Changes are written into the history. */
export default function VoucherDetail({ code, initial, onClose }: { code: string; initial?: VoucherAction; onClose: () => void }) {
  const { vouchers, setVouchers, catalog, bookings, days, can, ledger, country } = useApp()
  const { guarded } = useSession()
  const sync = useManifestSync()
  const book = useBookPayment()
  const actor = useActor()
  const [act, setAct] = useState<VoucherAction | null>(initial ?? null)
  const [notice, setNotice] = useState<string | null>(null)
  const v = vouchers.find((x) => x.code === code)
  if (!v) return null
  const type = catalog.find((c) => c.id === v.typeId)
  const booking = bookings.find((b) => b.id === v.bookingId)
  const day = days.find((d) => d.id === booking?.dayId)
  const window = day?.windows.find((w) => w.id === booking?.windowId)
  const manage = can(perm)
  const usable = isUsable(v)
  const left = daysLeft(v.validUntil, TODAY_ISO)
  const expired = isExpired(v, TODAY_ISO)
  const price = type ? termsOn(type, TODAY_ISO).price : v.price
  const treasurer = can('billing.bank.manage')

  const update = (patch: Partial<Voucher>, text: string, message?: string) => guarded(perm, () => {
    setVouchers((all) => all.map((x) => (x.code === v.code ? { ...x, ...patch, log: [...x.log, newLog(TODAY_ISO, actor, text)] } : x)))
    setNotice(message ?? text); setAct(null)
  })
  const comment = (text: string) => guarded(perm, () => setVouchers((all) => all.map((x) => (x.code === v.code ? { ...x, log: [...x.log, newLog(TODAY_ISO, actor, text, 'comment')] } : x))))

  const target = payTarget('Gutschein', v.code, v.buyer)
  /** The money goes into Finanzen first; Finanzen reports back to the voucher (paid, history). */
  const pay = (amount: number, c: PayChoice, dir: 'in' | 'out' = 'in') => guarded(perm, () => { book(target, amount, c, actor, dir); setNotice(dir === 'in' ? 'Die Zahlung ist gebucht, die Rechnung ist gesendet.' : 'Die Erstattung ist gebucht, die Gutschrift ist gesendet.'); setAct(null) })
  /** After the date, or after a no-show, a person decides. Nothing is lost by itself: the income of a no-show is taken back. */
  const decide = (d: Decided) => guarded(perm, () => {
    const noshow = v.status === 'redeemed_noshow'
    if (d.how === 'ablehnen') return update({ request: undefined }, `Anfrage abgelehnt: ${d.reason}. Mail an ${v.buyer.email} gesendet`, 'Abgelehnt, der Käufer ist per Mail informiert.')
    if (noshow) ledger.postSale({ code: v.code, amount: -v.price, categoryId: 'e-verfall', text: `Gutschein ${v.code} wieder aktiviert` })
    const extra = d.how === 'aufzahlung' ? d.amount : 0
    const how = d.how === 'verlaengern' ? 'verlängert' as const : extra > 0 ? 'mit Aufzahlung' as const : 'ohne Aufpreis' as const
    const what = d.how === 'verlaengern' ? `Verlängert bis ${dmy(d.until)}` : extra > 0 ? `Einlösen mit Aufzahlung ${eur(extra)} zugesagt` : 'Einlösen ohne Aufpreis zugesagt'
    setVouchers((all) => all.map((x) => (x.code === v.code ? {
      ...x, status: noshow ? 'active' : x.status, bookingId: noshow ? undefined : x.bookingId, request: undefined, validUntil: d.how === 'verlaengern' ? d.until : x.validUntil,
      released: d.how === 'verlaengern' && !noshow ? undefined : { by: actor, at: TODAY_ISO, how }, topUpOpen: extra > 0 ? extra : undefined,
      log: [...x.log, newLog(TODAY_ISO, actor, `${what}. Grund: ${d.reason}`), newLog(TODAY_ISO, 'System', `Entscheidung an ${x.buyer.email} gesendet, mit Link zur Terminwahl`)],
    } : x)))
    if (extra > 0 && d.pay.mode !== 'open') book(target, extra, d.pay, actor)
    setNotice(`${what}.`); setAct(null)
  })
  const writeOff = (reason: string) => guarded('billing.bank.manage', () => {
    ledger.postSale({ code: v.code, amount: v.price + (v.topUp ?? 0), categoryId: 'e-verfall', text: `Gutschein ${v.code} ausgebucht` })
    update({ status: 'written_off', wishDay: undefined }, `Ausgebucht, ${eur(v.price)} als verfallen verbucht. Grund: ${reason}`)
  })
  const open = (a: VoucherAction) => () => { setNotice(null); setAct(a) }
  const needsDecision = expired || v.status === 'redeemed_noshow'
  const actions = manage && (
    <>
      {needsDecision && <Button variant="primary" onClick={open('decide')}>{expired ? 'Einlösen entscheiden' : 'Wieder aktivieren'}</Button>}
      {usable && !expired && <Button variant={!v.bookingId && !v.wishDay && v.paid ? 'primary' : 'secondary'} disabled={!v.paid} onClick={open('redeem')}><span title={v.paid ? undefined : 'Erst die Zahlung erfassen'}>{v.bookingId ? 'Termin ändern' : v.wishDay ? 'Termin festlegen' : 'Termin buchen'}</span></Button>}
      {!v.paid && usable && <Button variant="primary" onClick={open('pay')}>Zahlung erfassen</Button>}
      {!!v.topUpOpen && <Button variant="primary" onClick={open('topup')}>Aufzahlung erfassen</Button>}
      {refundOpen(v) && <Button variant="primary" onClick={open('refund')}>Erstattung erfassen</Button>}
      {usable && !expired && <Button onClick={open('extend')}>Gültigkeit verlängern</Button>}
      {v.status !== 'cancelled' && v.status !== 'written_off' && <Button onClick={open('mail')}>PDF senden</Button>}
      {usable && <Button variant="danger" className="ml-auto" onClick={open('cancel')}>Stornieren</Button>}
      {usable && v.paid && treasurer && <Button onClick={open('writeoff')}>Ausbuchen</Button>}
      {v.status === 'cancelled' && !v.refunded && <Button onClick={() => update({ status: v.statusBeforeCancel ?? 'active', cancelReason: undefined, statusBeforeCancel: undefined }, 'Storno zurückgenommen', 'Der Gutschein ist wieder aktiv.')}>Storno zurücknehmen</Button>}
    </>
  )

  return (
    <DetailShell title={v.code} subtitle={type?.name ?? 'Unbekannte Art'} onClose={onClose} actions={actions} notice={notice} canComment={manage} onComment={comment} log={v.log}
      badges={<><Badge tone={VOUCHER_STATUS[v.status].tone}>{VOUCHER_STATUS[v.status].label}</Badge>{expired && <Badge tone="bad">Abgelaufen seit {dmy(v.validUntil)}</Badge>}{v.released && usable && <Badge tone="ok">{v.released.how}</Badge>}{v.refunded && <Badge tone="ok">Erstattet</Badge>}{refundOpen(v) && <Badge tone="warn">Erstattung offen</Badge>}{expiresSoon(v, TODAY_ISO) && <Badge tone="warn">Läuft in {left} {left === 1 ? 'Tag' : 'Tagen'} ab</Badge>}{!v.paid && (v.proof ? <Badge tone="warn">Nachweis geprüft</Badge> : <Badge tone="bad">Zahlung offen</Badge>)}</>}
      panel={act && (
        act === 'redeem' ? <RedeemPanel v={v} onDone={update} sync={sync} onCancel={() => setAct(null)} /> :
        act === 'extend' ? <ExtendPanel v={v} onDone={update} onCancel={() => setAct(null)} /> :
        act === 'decide' ? <DecidePanel v={v} price={price} onDone={decide} onCancel={() => setAct(null)} /> :
        act === 'pay' ? <PayPanel v={v} title="Zahlung erfassen" amount={openAmount(v)} part onDone={(c) => pay(openAmount(v), c)} onCancel={() => setAct(null)} /> :
        act === 'topup' ? <PayPanel v={v} title="Aufzahlung erfassen" amount={v.topUpOpen ?? 0} onDone={(c) => pay(v.topUpOpen ?? 0, c)} onCancel={() => setAct(null)} /> :
        act === 'refund' ? <PayPanel v={v} title="Erstattung erfassen" amount={v.price + (v.topUp ?? 0)} dir="out" onDone={(c) => pay(v.price + (v.topUp ?? 0), c, 'out')} onCancel={() => setAct(null)} /> :
        act === 'writeoff' ? <WriteOffPanel v={v} until={addMonths(v.bought, country.voucherYears * 12)} onDone={writeOff} onCancel={() => setAct(null)} /> :
        act === 'mail' ? <MailPanel v={v} onDone={update} onCancel={() => setAct(null)} /> :
        <CancelPanel v={v} withdraw={canWithdraw(v, TODAY_ISO)} hasBooking={!!booking} onDone={(reason) => { if (booking) sync.cancel(booking.id); update({ status: 'cancelled', statusBeforeCancel: v.status, cancelReason: reason }, `Storniert: ${reason}`, v.paid ? `Storniert. Die Erstattung von ${eur(v.price + (v.topUp ?? 0))} ist vorbereitet.` : 'Der Gutschein ist storniert.') }} onCancel={() => setAct(null)} />
      )}
      details={<>
        {v.request && !v.released && (
          <div className="rounded-lg border border-warn/40 bg-warn-soft px-4 py-3 text-sm"><div className="font-medium">Anfrage vom {dmy(v.request.at)}</div><div className="mt-0.5">{v.request.text}</div></div>
        )}
        {expired && <ExpiredFacts v={v} price={price} />}
        <Section title="Gutschein">
          <Row label="Art">{type?.name}</Row>
          <Row label="Gekauft am">{dmy(v.bought)}{v.legacy && <Badge>Übernommen</Badge>}</Row>
          <Row label="Gültig bis"><span className={expired ? 'text-bad' : expiresSoon(v, TODAY_ISO) ? 'text-warn' : ''}>{dmy(v.validUntil)}</span></Row>
          <Row label="Preis">{eur(v.price)}</Row>
          <Row label="Bezahlt">{v.paid ? `${PAY_NAME[v.pay]}${v.paidOn ? ` am ${dmy(v.paidOn)}` : ''}` : v.received ? `${eur(v.received)}, offen ${eur(openAmount(v))}` : v.proof ? `noch offen, Bestätigung geprüft von ${v.proof.by} am ${dmy(v.proof.at)}${v.proof.note ? ` (${v.proof.note})` : ''}` : 'noch offen'}</Row>
          {(v.topUp || v.topUpOpen) && <Row label="Aufzahlung">{v.topUp ? `${eur(v.topUp)} bezahlt` : `${eur(v.topUpOpen!)} offen`}</Row>}
          <Row label="Ertrag">{v.status === 'redeemed' ? 'Beim Flug verbucht' : v.status === 'redeemed_noshow' || v.status === 'written_off' ? 'Als verfallen verbucht' : v.status === 'cancelled' ? 'Keiner' : v.paid ? `Noch nicht verbucht, Verbindlichkeit ${eur(v.price + (v.topUp ?? 0))}` : 'Noch nicht verbucht'}</Row>
        </Section>
        <Section title="Termin">
          {booking && day ? (
            <>
              <Row label="Sprungtag">{dayName(day.date)}{window ? ` · ${windowLabel(window)}` : ''}</Row>
              <Row label="Gast">{booking.first} {booking.last}{booking.weight ? ` · ${booking.weight} kg` : ''}</Row>
              <Row label="Im Manifest"><Link to={`/manifest/${day.id}?tab=tandem`} className="font-medium text-brand hover:underline">Tag öffnen</Link></Row>
            </>
          ) : v.wishDay ? <Row label="Wunschtermin">{dayName(v.wishDay)}<Badge tone="warn">belegt keinen Platz</Badge></Row> : <Row label="Termin">Noch keiner</Row>}
        </Section>
        <Section title="Käufer">
          <Row label="Name">{fullName(v.buyer)}</Row>
          <Row label="E-Mail"><a href={`mailto:${v.buyer.email}`} className="text-brand hover:underline">{v.buyer.email}</a></Row>
          {v.buyer.phone && <Row label="Telefon">{v.buyer.phone}</Row>}
        </Section>
        {v.message && <Section title="Nachricht"><Row label="Persönliche Nachricht">{v.message}</Row></Section>}
      </>}
    />
  )
}

type Done = (patch: Partial<Voucher>, text: string, message?: string) => void

function RedeemPanel({ v, onDone, sync, onCancel }: { v: Voucher; onDone: Done; sync: ReturnType<typeof useManifestSync>; onCancel: () => void }) {
  const { bookings, days } = useApp()
  const booking = bookings.find((b) => b.id === v.bookingId)
  const [pencil, setPencil] = useState(false)
  const [slot, setSlot] = useState<Slot>(booking?.windowId ? { dayId: booking.dayId, windowId: booking.windowId } : NO_SLOT)
  const [wish, setWish] = useState(v.wishDay ?? '')
  const [first, setFirst] = useState(booking?.first ?? '')
  const [last, setLast] = useState(booking?.last ?? '')
  const [kg, setKg] = useState(booking?.weight ? String(booking.weight) : '')
  const day = days.find((d) => d.id === slot.dayId)
  const win = day?.windows.find((w) => w.id === slot.windowId)
  const okGuest = first.trim() !== '' && last.trim() !== ''
  const ok = pencil ? wish >= TODAY_ISO && (!!v.released || wish <= v.validUntil) : !!win && okGuest

  const confirm = () => {
    if (pencil) return onDone({ wishDay: wish, status: 'pre_scheduled' }, `Wunschtermin ${dmy(wish)} vorgemerkt, belegt keinen Platz`)
    const where = `${dayName(day!.date)} (${windowLabel(win!)})`
    if (booking) { sync.move(booking.id, slot.dayId, slot.windowId); return onDone({}, `Termin geändert auf ${where}`) }
    const id = `bk-${Date.now()}`
    sync.add({ id, dayId: slot.dayId, windowId: slot.windowId, first: first.trim(), last: last.trim(), weight: kg ? Number(kg) : undefined, email: v.buyer.email, phone: v.buyer.phone, source: 'Telefon', voucher: v.code, paidOnline: false, price: v.price, state: 'gebucht' })
    onDone({ bookingId: id, wishDay: undefined, status: 'reserved' }, `Termin ${where} gebucht für ${first.trim()} ${last.trim()}`)
  }
  return (
    <ActionPanel title={booking ? 'Termin ändern' : 'Termin buchen'} confirm={pencil ? 'Vormerken' : booking ? 'Termin ändern' : 'Termin buchen'} disabled={!ok} onConfirm={confirm} onCancel={onCancel}>
      {!booking && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pencil} onChange={(e) => setPencil(e.target.checked)} />Nur vormerken (Wunschtermin, belegt keinen Platz)</label>}
      {pencil ? (
        <Field label="Wunschtermin"><input type="date" aria-label="Wunschtermin" min={TODAY_ISO} max={v.released ? undefined : v.validUntil} value={wish} onChange={(e) => setWish(e.target.value)} className={field} /></Field>
      ) : (
        <>
          <SlotPicker value={slot} onChange={setSlot} maxIso={v.released ? undefined : v.validUntil} selfId={booking?.id} />
          {!booking && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Vorname des Gasts"><input aria-label="Vorname" value={first} onChange={(e) => setFirst(e.target.value)} className={input} /></Field>
              <Field label="Nachname"><input aria-label="Nachname" value={last} onChange={(e) => setLast(e.target.value)} className={input} /></Field>
              <Field label="Gewicht (kg)"><input aria-label="Gewicht" inputMode="numeric" value={kg} onChange={(e) => setKg(e.target.value.replace(/\D/g, ''))} className={input} /></Field>
            </div>
          )}
        </>
      )}
    </ActionPanel>
  )
}

const MONTHS = [1, 3, 6, 12]
function ExtendPanel({ v, onDone, onCancel }: { v: Voucher; onDone: Done; onCancel: () => void }) {
  const base = v.validUntil > TODAY_ISO ? v.validUntil : TODAY_ISO
  const [until, setUntil] = useState(addMonths(base, 3))
  const [reason, setReason] = useState('')
  const ok = until > base && reason !== ''
  return (
    <ActionPanel title="Gültigkeit verlängern" confirm="Verlängern" disabled={!ok} onConfirm={() => onDone({ validUntil: until }, `Gültigkeit von ${dmy(v.validUntil)} auf ${dmy(until)} verlängert. Grund: ${reason}`, `Der Gutschein gilt jetzt bis ${dmy(until)}.`)} onCancel={onCancel}>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Gültig bis"><input type="date" aria-label="Neues Ablaufdatum" min={base} value={until} onChange={(e) => setUntil(e.target.value)} className={field} /></Field>
        <div className="flex gap-1.5 pb-0.5">{MONTHS.map((m) => <Button key={m} onClick={() => setUntil(addMonths(base, m))}>+{m} {m === 1 ? 'Monat' : 'Monate'}</Button>)}</div>
      </div>
      <ReasonField onChange={setReason} />
    </ActionPanel>
  )
}

/** What the staff has to know before deciding: since when, paid then, price today. */
function ExpiredFacts({ v, price }: { v: Voucher; price: number }) {
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-lg border border-bad/30 bg-bad-soft px-4 py-3 text-sm sm:grid-cols-4">
      {[['Abgelaufen seit', dmy(v.validUntil)], ['Bezahlt', eur(v.price)], ['Preis heute', eur(price)], ['Differenz', eur(Math.max(0, price - v.price))]].map(([k, x]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="font-semibold tabular-nums">{x}</dd></div>)}
    </dl>
  )
}

type How = 'ohne' | 'aufzahlung' | 'verlaengern' | 'ablehnen'
interface Decided { how: How; amount: number; pay: PayChoice; until: string; reason: string }
function DecidePanel({ v, price, onDone, onCancel }: { v: Voucher; price: number; onDone: (d: Decided) => void; onCancel: () => void }) {
  const diff = Math.max(0, price - v.price)
  const [how, setHow] = useState<How>(diff > 0 ? 'aufzahlung' : 'ohne')
  const [amount, setAmount] = useState(String(diff))
  const [pay, setPay] = useState<PayChoice>({ ...NEW_PAY, mode: 'open' })
  const [until, setUntil] = useState(addMonths(TODAY_ISO, 6))
  const [reason, setReason] = useState('')
  const n = Number(amount.replace(',', '.'))
  const ok = reason !== '' && (how !== 'aufzahlung' || (n > 0 && payReady(pay, n))) && (how !== 'verlaengern' || until > TODAY_ISO)
  const confirm = how === 'ohne' ? 'Ohne Aufpreis freigeben' : how === 'verlaengern' ? 'Verlängern' : how === 'ablehnen' ? 'Ablehnen und Mail senden' : pay.mode === 'open' ? `Freigeben, ${eur(n || 0)} offen` : payConfirm(pay, n || 0)
  return (
    <ActionPanel title={v.status === 'redeemed_noshow' ? 'Nach dem Nichterscheinen wieder aktivieren' : 'Abgelaufenen Gutschein einlösen'} confirm={confirm} disabled={!ok} danger={how === 'ablehnen'} onConfirm={() => onDone({ how, amount: n, pay, until, reason })} onCancel={onCancel}>
      <Segmented<How> value={how} onChange={setHow} options={[{ value: 'ohne', label: 'Ohne Aufpreis' }, { value: 'aufzahlung', label: 'Mit Aufzahlung' }, { value: 'verlaengern', label: 'Verlängern' }, { value: 'ablehnen', label: 'Ablehnen' }]} />
      {how === 'aufzahlung' && (
        <>
          <Field label="Aufzahlung (€)"><input aria-label="Aufzahlung" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d,.]/g, ''))} className={`${field} w-28 text-right tabular-nums`} /></Field>
          <PaymentFields value={pay} onChange={setPay} amount={n || 0} allowOpen hint={v.code} />
        </>
      )}
      {how === 'verlaengern' && <Field label="Gültig bis"><input type="date" aria-label="Neues Datum" min={TODAY_ISO} value={until} onChange={(e) => setUntil(e.target.value)} className={field} /></Field>}
      <ReasonField onChange={setReason} />
    </ActionPanel>
  )
}

function PayPanel({ v, title, amount, dir = 'in', part, onDone, onCancel }: { v: Voucher; title: string; amount: number; dir?: 'in' | 'out'; part?: boolean; onDone: (c: PayChoice) => void; onCancel: () => void }) {
  const [c, setC] = useState<PayChoice>(NEW_PAY)
  const cashOk = useCashOut(c, amount, dir)
  return (
    <ActionPanel title={title} confirm={payConfirm(c, amount, dir)} disabled={!payReady(c, amount) || !cashOk} onConfirm={() => onDone(c)} onCancel={onCancel}>
      {dir === 'out' && <div className="text-sm">{eur(amount)} gehen zurück an {fullName(v.buyer)}.</div>}
      <PaymentFields value={c} onChange={setC} amount={amount} dir={dir} allowPart={part} hint={v.code} what={`Gutschein ${v.code}`} />
    </ActionPanel>
  )
}

/** Only by hand, by the Kassier: the claim ends and becomes income. Warns while the statutory period of the country still runs. */
function WriteOffPanel({ v, until, onDone, onCancel }: { v: Voucher; until: string; onDone: (reason: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState('')
  return (
    <ActionPanel danger title={`${v.code} ausbuchen`} confirm={`Ausbuchen · ${eur(v.price + (v.topUp ?? 0))}`} disabled={!reason} onConfirm={() => onDone(reason)} onCancel={onCancel}>
      {until > TODAY_ISO && <div className="rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad">Die gesetzliche Frist läuft noch bis {dmy(until)}. Der Käufer kann den Sprung bis dahin verlangen.</div>}
      <ReasonField onChange={setReason} />
    </ActionPanel>
  )
}

function MailPanel({ v, onDone, onCancel }: { v: Voucher; onDone: Done; onCancel: () => void }) {
  const [to, setTo] = useState(v.buyer.email)
  return (
    <ActionPanel title="Gutschein-PDF senden" confirm="Senden" disabled={!to.includes('@')} onConfirm={() => onDone({}, `Gutschein-PDF an ${to} gesendet`, `Das PDF ist an ${to} unterwegs.`)} onCancel={onCancel}>
      <Field label="An"><input type="email" aria-label="Empfänger" value={to} onChange={(e) => setTo(e.target.value)} className={input} /></Field>
    </ActionPanel>
  )
}

/** A voucher is not paid out in cash, except for these reasons. */
const CANCEL = { widerruf: 'Widerruf innerhalb von 14 Tagen', verein: 'Der Verein kann den Sprung nicht durchführen', kulanz: 'Kulanz', irrtum: 'Irrtümlich ausgestellt' } as const
function CancelPanel({ v, hasBooking, withdraw, onDone, onCancel }: { v: Voucher; hasBooking: boolean; withdraw: boolean; onDone: (reason: string) => void; onCancel: () => void }) {
  const [why, setWhy] = useState<keyof typeof CANCEL | ''>(withdraw ? 'widerruf' : '')
  const [text, setText] = useState('')
  const needText = why === 'kulanz'
  return (
    <ActionPanel danger title={`${v.code} stornieren`} confirm="Stornieren" disabled={!why || (needText && !text.trim())} onConfirm={() => why && onDone([CANCEL[why], text.trim()].filter(Boolean).join(': '))} onCancel={onCancel}>
      <Field label="Grund"><select aria-label="Stornogrund" value={why} onChange={(e) => setWhy(e.target.value as keyof typeof CANCEL)} className={input}><option value="">Grund wählen</option>{(Object.keys(CANCEL) as (keyof typeof CANCEL)[]).filter((k) => k !== 'widerruf' || withdraw).map((k) => <option key={k} value={k}>{CANCEL[k]}</option>)}</select></Field>
      <Field label={needText ? 'Begründung' : 'Anmerkung (optional)'}><input aria-label="Begründung" value={text} onChange={(e) => setText(e.target.value)} className={input} /></Field>
      {hasBooking && <div className="text-sm">Der gebuchte Termin wird mitstorniert.</div>}
      {v.paid && <div className="text-sm">Zu erstatten: <b className="font-semibold">{eur(v.price + (v.topUp ?? 0))}</b> an {fullName(v.buyer)}</div>}
    </ActionPanel>
  )
}
