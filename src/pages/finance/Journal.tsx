import clsx from 'clsx'
import { ArrowLeftRight, Check, ChevronRight, FilePlus2, Lock, Sparkles, Wand2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AUSLAGE_ID, eur, members, type BankLine } from '../../data'
import { Button, Card, Drawer, FilePick, Segmented, SplitButton, usePaging, type PickedFile } from '../../ui'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Provisional, useProvisionalCash } from '../manifest/closingPreview'
import { dmy } from '../manifest/data'
import { Field, field } from '../tickets/parts'
import AccountStrip, { Transfer } from './AccountStrip'
import AwaitingMoney from './AwaitingMoney'
import { useDetail } from './Details'
import { amountOk, codingOk, FilterBar, inRange, isFiltered, NO_FILTERS, textOk, type Filters } from './filters'
import { DIFF_LABEL, type Coding, type Ledger } from './ledger'
import { recordPayouts } from './memberDocs'
import { cashLack, cents, confLabel, Dot, SAFE } from './parts'
import { ReceiptForm, useCountersign } from './ReceiptDialogs'
import { RulesDrawer } from './Rules'
import { suggestionOf, useRules, type Rule } from './ruleStore'
import { counterCandidates, counterOf, gapsOf, isTodo, isUnpaid, openOfReceipt, LATER, lineStatus, needsProof, ownDocsOf, ownStateOf, PROOF, proofOf, receiptsOf, STATEMENT, type Proof } from './status'

type View = 'alle' | 'bearbeiten'
/** What the tab opens with when another tab sends the person here (an account, a month with open items, a kind of proof). */
export interface JournalPreset { account?: string; month?: string; todo?: boolean; proof?: Proof; /** Open this booking at once (a link from a Betriebskonto, an invoice). */ line?: string }

const COLS = 'md:grid-cols-[5.5rem_minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,1.4fr)_6.5rem_8.5rem]'
const monthRange = (m: string) => ({ from: `${m}-01`, to: `${m}-${String(new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate()).padStart(2, '0')}` })

/**
 * Every booking of every account, newest first. A booking is a fact and needs no confirmation, only its connections: an assignment and
 * (with few exceptions) invoices that cover it. The left edge shows where it stands: amber while something is missing (the status names
 * it), green when it is done. A click opens it (an unassigned one straight in the assignment). "Zu bearbeiten" is the quick view of the
 * incomplete ones, plus the other open points of the treasurer as counted links. A booking can still change until its period is released.
 * Auslagen of members have their own tab.
 */
export default function Journal({ ledger, preset }: { ledger: Ledger; preset?: JournalPreset }) {
  const rules = useRules()
  const bookings = ledger.lines.filter((l) => l.accountId !== AUSLAGE_ID)
  const auslagen = ledger.lines.filter((l) => l.accountId === AUSLAGE_ID)
  // Opens on what is to do; with nothing to do it opens on everything.
  const [view, setView] = useState<View>(() => (preset?.proof ? 'alle' : preset?.todo || bookings.some((l) => isTodo(lineStatus(l, ledger))) ? 'bearbeiten' : 'alle'))
  const [f, setF] = useState<Filters>({ ...NO_FILTERS, account: preset?.account ?? '', ...(preset?.month ? monthRange(preset.month) : {}) })
  const [proof, setProof] = useState<Proof | ''>(preset?.proof ?? '')
  const [creating, setCreating] = useState<null | 'receipt' | 'line' | 'transfer' | 'import' | 'rules'>(null)
  const [bulk, setBulk] = useState(false)
  const { show, node } = useDetail(ledger)
  const may = useApp().can('billing.bank.manage')
  // A link to one booking opens it once; closing it leaves the list.
  useEffect(() => { if (preset?.line) show({ line: preset.line }) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const items = bookings.map((l) => ({ l, status: lineStatus(l, ledger) }))
  const todo = items.filter((i) => isTodo(i.status))
  const safe = todo.flatMap((i) => {
    const s = i.status === 'offen' ? suggestionOf(i.l, ledger, rules) : undefined
    return s && s.confidence >= SAFE ? [{ line: i.l, target: s.target }] : []
  })
  // Filtered by cost center or category, the list answers "what did this cost": Auslagen are booked on cost centers too, so they belong in it.
  const coded = !!(f.cc || f.cat)
  const pool = coded && !f.account ? [...items, ...auslagen.map((l) => ({ l, status: lineStatus(l, ledger) }))] : items
  const shown = pool
    .filter(({ l, status }) => (view === 'alle' || isTodo(status)) && (!f.account || l.accountId === f.account) && (!proof || proofOf(l, ledger) === proof) && inRange(l.date, f) && amountOk(l.amount, f) && codingOk(ledger.codingOfLine(l), f) && textOk(haystack(l, ledger), f.q))
    .sort((a, b) => b.l.date.localeCompare(a.l.date) || b.l.id.localeCompare(a.l.id))
  const paging = usePaging(shown, JSON.stringify([view, f, proof]))
  // Filtered by cost center or category, a booking counts only with its part on the selection (a split insurance counts 60 %, not the whole line),
  // and the Umlage of flights on the selection is added: the same figures as the Ergebnis, for any period.
  const cats = new Map(ledger.categories.map((c) => [c.id, c]))
  const hit = (c: Coding) => (!f.cc || c.costCenterId === f.cc) && (!f.cat || c.categoryId === f.cat)
  // An Umlage has no account, text, amount, Beleg or status of its own: any of those filters leaves it out.
  const internalOk = coded && view === 'alle' && !f.account && !f.q && !f.min && !f.max && !f.supplier && !proof
  const internalParts = internalOk ? ledger.internal.filter((p) => inRange(p.date, f)).flatMap((p) => p.coding.filter(hit).map((c) => ({ c, value: (cats.get(c.categoryId)?.type === 'Kosten' ? -1 : 1) * c.amount }))) : []
  const codedParts = coded ? [...shown.flatMap(({ l }) => ledger.codingOfLine(l).filter(hit).map((c) => ({ c, value: (l.amount < 0 ? -1 : 1) * c.amount }))), ...internalParts] : []
  const umlage = internalParts.reduce((n, x) => n + x.value, 0)
  const income = coded ? codedParts.filter((x) => cats.get(x.c.categoryId)?.type === 'Ertrag').reduce((n, x) => n + x.value, 0) : shown.filter((i) => i.l.amount > 0).reduce((n, i) => n + i.l.amount, 0)
  const cost = coded ? codedParts.filter((x) => cats.get(x.c.categoryId)?.type !== 'Ertrag').reduce((n, x) => n + x.value, 0) : shown.filter((i) => i.l.amount < 0).reduce((n, i) => n + i.l.amount, 0)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<View> value={view} onChange={setView} options={[{ value: 'alle', label: `Alle (${items.length})` }, { value: 'bearbeiten', label: `Zu bearbeiten (${todo.length})` }]} />
        {may && <div className="flex flex-wrap gap-2">
          <SplitButton onClick={() => setCreating('line')} actions={[
            { label: 'Umbuchung', onSelect: () => setCreating('transfer') },
            { label: 'Kontoauszug importieren', onSelect: () => setCreating('import') },
          ]}>Buchung erfassen</SplitButton>
          <Button onClick={() => setCreating('receipt')}><FilePlus2 size={16} /> Beleg erstellen</Button>
          <Button onClick={() => setCreating('rules')}><Wand2 size={16} /> Regeln</Button>
          {view === 'bearbeiten' && safe.length > 0 && <Button onClick={() => setBulk(true)}><Sparkles size={16} /> {safe.length} Vorschläge übernehmen</Button>}
        </div>}
      </div>

      <AccountStrip ledger={ledger} value={f.account} onChange={(account) => setF({ ...f, account })} />
      <FilterBar value={f} onChange={(next) => { setF(next); if (!isFiltered(next)) setProof('') }} ledger={ledger}>
        <select aria-label="Beleg" value={proof} onChange={(e) => setProof(e.target.value as Proof | '')} className={clsx(field, proof && 'border-brand')}>
          <option value="">Alle Belege</option>
          {(Object.keys(PROOF) as Proof[]).map((p) => <option key={p} value={p}>{PROOF[p]}</option>)}
        </select>
      </FilterBar>
      {view === 'bearbeiten' && <MoreTodo ledger={ledger} />}
      {view === 'bearbeiten' && <AwaitingMoney />}

      <Card className="overflow-hidden">
        <div className={clsx('hidden gap-x-3 border-b border-line bg-slate-50 px-3 py-2 pl-[calc(0.75rem+3px)] text-xs font-medium uppercase tracking-wide text-muted md:grid', COLS)}>
          <span>Datum</span><span>Buchung</span><span>Beleg</span><span>Kostenstelle · Kostenart</span><span className="text-right">Betrag</span><span>Status</span>
        </div>
        <div className="divide-y divide-line">
          {paging.rows.map(({ l }) => (
            <Line key={l.id} line={l} ledger={ledger} rules={rules} onOpen={() => show({ line: l.id })} onInvoice={(id) => show({ invoice: id })} onLine={(id) => show({ line: id })} />
          ))}
          {shown.length === 0 && <p className="p-6 text-center text-sm text-muted">{view === 'bearbeiten' && !isFiltered(f) && !proof ? 'Alles zugeordnet.' : 'Keine Buchungen für diese Auswahl.'}</p>}
        </div>
        {paging.bar}
        <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 border-t border-line bg-slate-50 px-4 py-2 text-xs text-muted">
          <span>{shown.length} Buchungen</span>
          {coded && umlage !== 0 && <span>davon Umlage aus Flügen <b className="tabular-nums text-ink">{eur(umlage)}</b></span>}
          <span>{coded ? 'Erträge' : 'Einnahmen'} <b className="tabular-nums text-ok">{eur(income)}</b></span>
          <span>{coded ? 'Kosten' : 'Ausgaben'} <b className="tabular-nums text-bad">{eur(cost)}</b></span>
          <span>{coded ? 'Ergebnis' : 'Saldo'} <b className="tabular-nums text-ink">{eur(income + cost)}</b></span>
        </div>
      </Card>

      {creating === 'receipt' && <ReceiptForm ledger={ledger} onClose={() => setCreating(null)} />}
      {creating === 'transfer' && <Transfer ledger={ledger} onClose={() => setCreating(null)} />}
      {creating === 'line' && <NewLine ledger={ledger} account={f.account} onClose={() => setCreating(null)} />}
      {creating === 'import' && <ImportStatement ledger={ledger} account={f.account} onClose={() => setCreating(null)} />}
      {creating === 'rules' && <RulesDrawer ledger={ledger} onClose={() => setCreating(null)} />}
      {bulk && <BulkConfirm items={safe} ledger={ledger} onEdit={(id) => show({ assign: id })} onClose={() => setBulk(false)} />}
      {node}
    </div>
  )
}

/** Everything a person may type to find a booking: the text, the account, the target, the invoices and the amount. */
function haystack(l: BankLine, ledger: Ledger) {
  const target = ledger.done[l.id]
  const rs = receiptsOf(l, ledger)
  return [l.text, l.bookingText, ledger.accountName(l.accountId), target ? ledger.label(target) : l.suggestion && ledger.label(l.suggestion.target), eur(l.amount), String(Math.abs(l.amount)).replace('.', ','), ...rs.flatMap((r) => [r.supplier, r.number, r.name])]
}

/**
 * [Entwurf] The other open points of the treasurer, counted, each a link to where it is done: invoices waiting for their payment, members in
 * the minus, flights to charge, bookings without a receipt. "Zu bearbeiten" is the one inbox; the work itself stays in its own place.
 */
function MoreTodo({ ledger }: { ledger: Ledger }) {
  const { can, flights, hasAccount } = useApp()
  const unpaid = ledger.receipts.filter((r) => isUnpaid(r, ledger))
  const minus = members.filter((m) => hasAccount(m.id) && (ledger.balances[m.id] ?? m.balance) < 0)
  const toCharge = flights.filter((x) => x.state === 'offen')
  const mayCountersign = useCountersign()
  const toSign = ledger.lines.filter((l) => proofOf(l, ledger) === 'unterschrift' && mayCountersign(ledger.exempt[l.id]))
  const expenses = can('billing.bank.manage') ? ledger.expenses.filter((x) => x.status === 'offen') : []
  const orders = ledger.payoutOrders.filter((o) => !o.lineId)
  const links: { label: string; hint: string; to?: string; onClick?: () => void }[] = [
    ...(expenses.length ? [{ label: `${expenses.length} Auslagen zur Prüfung`, hint: eur(expenses.reduce((n, x) => n + (ledger.receipts.find((r) => r.id === x.receiptId)?.amount ?? x.own?.doc.amount ?? 0), 0)), to: '/finanzen?tab=auslagen' }] : []),
    ...(unpaid.length ? [{ label: `${unpaid.length} Rechnungen ohne Zahlung`, hint: eur(unpaid.reduce((n, r) => n + openOfReceipt(r), 0)), to: '/finanzen?tab=rechnungen&status=ohne' }] : []),
    ...(minus.length && can('billing.accounts.view') ? [{ label: `${minus.length} Mitglieder im Minus`, hint: eur(minus.reduce((n, m) => n + (ledger.balances[m.id] ?? m.balance), 0)), to: '/finanzen?tab=konten&filter=minus' }] : []),
    ...(toCharge.length && can('billing.flights.charge') ? [{ label: `${toCharge.length} Flüge zu verrechnen`, hint: eur(toCharge.reduce((n, x) => n + x.amount, 0)), to: '/bordbuch?nur=verrechnen' }] : []),
    ...(orders.length ? [{ label: orders.length === 1 ? `Zahlungsauftrag an ${members.find((m) => m.id === orders[0].memberId)?.name}` : `${orders.length} Zahlungsaufträge offen`, hint: eur(-orders.reduce((n, o) => n + o.amount, 0)), to: orders.length === 1 ? `/mitglieder/${orders[0].memberId}?tab=konto` : '/finanzen?tab=konten' }] : []),
    ...(toSign.length ? [{ label: `${toSign.length} Eigenbelege gegenzeichnen`, hint: eur(toSign.reduce((n, l) => n + l.amount, 0)), to: '/finanzen?tab=rechnungen&status=ausnahmen' }] : []),
  ]
  if (links.length === 0) return null
  const chip = 'inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm hover:border-brand hover:text-brand'
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">Außerdem offen</span>
      {links.map((x) => {
        const inner = <><span className="font-medium">{x.label}</span><span className="text-xs tabular-nums text-muted">{x.hint}</span><ChevronRight size={14} className="text-muted" /></>
        return x.to ? <Link key={x.label} to={x.to} className={chip}>{inner}</Link> : <button key={x.label} onClick={x.onClick} className={chip}>{inner}</button>
      })}
    </div>
  )
}

/** The left edge of a booking: amber while a connection is missing, green when it is done; a released period greys the row. */
export const edgeOf = (gaps: string[], locked: boolean) => clsx('border-l-[3px]', gaps.length ? 'border-l-amber-400' : 'border-l-green-600', locked && 'bg-slate-50/70')

/** What a booking still misses, or that it is done (with a lock once its period is released). */
export function GapsText({ gaps, locked }: { gaps: string[]; locked: boolean }) {
  if (gaps.length) return <span className="text-xs font-medium leading-snug text-amber-900">Fehlt: {gaps.join(' · ')}</span>
  return <span className="inline-flex items-center gap-1 text-xs font-medium text-ok">{locked ? <Lock size={12} /> : <Check size={12} />}Fertig</span>
}

function Line({ line: l, ledger, rules, onOpen, onInvoice, onLine }: { line: BankLine; ledger: Ledger; rules: Rule[]; onOpen: () => void; onInvoice: (id: string) => void; onLine: (id: string) => void }) {
  const target = ledger.done[l.id]
  const s = target ? undefined : suggestionOf(l, ledger, rules)
  const rs = receiptsOf(l, ledger)
  const ex = ledger.exempt[l.id]
  const own = ownStateOf(l, ledger)
  const counter = counterOf(l, ledger)
  const counterAt = !target && s?.target.kind === 'umbuchung' ? counterCandidates(l, s.target.accountId, ledger)[0] : undefined
  const proposed = rs.length === 0 ? ledger.receipts.find((r) => !r.lineId && r.suggestion?.lineId === l.id) : undefined
  const gaps = gapsOf(l, ledger)
  const locked = ledger.isLocked(l.date)
  const stop = (fn: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn() }
  const provisional = useProvisionalCash()(l)
  return (
    <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === 'Enter' && onOpen()}
      className={clsx('grid cursor-pointer gap-x-3 gap-y-1 px-3 py-2 hover:bg-slate-50 md:items-center', COLS, edgeOf(gaps, locked))}>
      <div className="text-xs text-muted">{dmy(l.date)}</div>

      <div className="min-w-0">
        <div className="text-sm font-medium leading-snug" title={l.bookingText ? `Bank: ${l.text}` : undefined}>{l.bookingText ?? l.text}</div>
        <div className="flex items-center gap-1.5 text-xs text-muted"><span className="rounded bg-slate-100 px-1.5 py-px">{ledger.accountName(l.accountId)}</span>{provisional && <Provisional />}{l.check && <span title={l.check.text} className={l.check.tone === 'ok' ? 'text-ok' : 'text-warn'}><Sparkles size={12} /></span>}</div>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-1">
        {rs.slice(0, 2).map((r) => (
          <button key={r.id} onClick={stop(() => onInvoice(r.id))} title={`${r.supplier}${r.number ? ` · ${r.number}` : ''}`} className="max-w-[11rem] truncate rounded-full bg-ok-soft px-2 py-px text-[11px] font-medium text-ok hover:underline">{r.supplier}{r.number ? ` ${r.number}` : ''}</button>
        ))}
        {rs.length > 2 && <span className="text-[11px] text-muted">+{rs.length - 2}</span>}
        {proposed && <button onClick={stop(() => onInvoice(proposed.id))} title="Vorgeschlagene Rechnung" className="max-w-[11rem] truncate rounded-full border border-dashed border-ok/60 px-2 py-px text-[11px] font-medium text-ok hover:underline">{proposed.supplier}{proposed.number ? ` ${proposed.number}` : ''}?</button>}
        {counter && <button onClick={stop(() => onLine(counter.id))} title="Gegenbuchung öffnen" className="inline-flex max-w-[11rem] items-center gap-1 truncate rounded-full bg-slate-100 px-2 py-px text-[11px] font-medium text-ink hover:underline"><ArrowLeftRight size={11} />{ledger.accountName(counter.accountId)}</button>}
        {counterAt && <span title="Gegenbuchung schon erfasst" className="inline-flex items-center gap-1 rounded-full border border-dashed border-line px-2 py-px text-[11px] text-muted"><ArrowLeftRight size={11} />{ledger.accountName(counterAt.accountId)} {dmy(counterAt.date)}</span>}
        {ownDocsOf(l, ledger).filter((d) => d.kind !== 'gegenbuchung').map((d) => <span key={d.label} title={`${d.label} · von uns ausgestellt`} className="max-w-[11rem] truncate rounded-full bg-slate-100 px-2 py-px text-[11px] font-medium text-ink">{d.code ?? d.label}</span>)}
        {(ledger.diffs[l.id] ?? []).map((d, i) => <span key={`d${i}`} title={d.reason} className="rounded-full border border-dashed border-line px-2 py-px text-[11px] text-muted">{DIFF_LABEL[d.kind]}</span>)}
        {rs.length === 0 && !proposed && needsProof(l, ledger) && (ex?.reason === STATEMENT
          ? <span className="rounded-full bg-slate-100 px-2 py-px text-[11px] font-medium text-ink">Kontoauszug</span>
          : <span className={clsx('rounded-full px-2 py-px text-[11px] font-medium', own === 'gedeckt' ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-amber-900')}>{ex?.own ? `Eigenbeleg ${ex.own.no}` : ex?.reason === LATER ? 'kommt später' : 'fehlt'}</span>)}
      </div>

      <div className="min-w-0 text-sm">
        {target ? <div className="truncate" title={ledger.label(target)}>{ledger.label(target)}</div>
          : s ? <div className="flex items-center gap-1.5 text-muted" title={s.why}><Dot c={s.confidence} /><span className="truncate">{ledger.label(s.target)}<span className="text-xs"> · {s.rule ? 'Regel' : confLabel(s.confidence)}</span></span></div>
          : <div className="text-muted">Kein Vorschlag</div>}
      </div>

      <div className={clsx('text-sm font-semibold tabular-nums md:text-right', l.amount < 0 ? 'text-bad' : 'text-ok')}>{eur(l.amount)}</div>

      <div className="min-w-0"><GapsText gaps={gaps} locked={locked} /></div>
    </div>
  )
}

/** A booking by hand: for a cash box, a savings book, interest, anything a statement does not bring. */
function NewLine({ ledger, account, onClose }: { ledger: Ledger; account: string; onClose: () => void }) {
  const accounts = ledger.accounts.filter((a) => !a.archived)
  const [acc, setAcc] = useState(account)
  const [date, setDate] = useState(TODAY_ISO)
  const [text, setText] = useState('')
  const [dir, setDir] = useState<'' | 'ein' | 'aus'>('')
  const [amount, setAmount] = useState('')
  const { guarded } = useSession()
  const value = cents(amount)
  const lack = dir === 'aus' ? cashLack(ledger, acc, value / 100) : null
  const valid = !lack && !!acc && !!dir && text.trim() !== '' && value > 0 && date !== ''
  return (
    <Drawer open title="Buchung erfassen" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!valid} onClick={() => guarded('billing.bank.manage', () => { ledger.addLine({ accountId: acc, date, text: text.trim(), amount: (dir === 'ein' ? value : -value) / 100 }); onClose() })}>Buchung erfassen</Button></div>}>
      <div className="space-y-4 text-sm">
        <Field label="Konto"><select aria-label="Konto" value={acc} onChange={(e) => setAcc(e.target.value)} className={`${field} w-full`}><option value="">Bitte wählen</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
        <Segmented value={dir} onChange={setDir} options={[{ value: 'aus', label: 'Ausgabe' }, { value: 'ein', label: 'Einnahme' }]} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Datum"><input type="date" aria-label="Datum" max={TODAY_ISO} value={date} onChange={(e) => setDate(e.target.value)} className={`${field} w-full`} /></Field>
          <Field label="Betrag (€)"><input aria-label="Betrag" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${field} w-full text-right tabular-nums`} /></Field>
          <Field label="Buchungstext" className="col-span-2"><input aria-label="Buchungstext" value={text} onChange={(e) => setText(e.target.value)} className={`${field} w-full`} /></Field>
        </div>
        {lack && <p className="text-bad">{lack}</p>}
      </div>
    </Drawer>
  )
}

/**
 * [Entwurf] A statement file for an account without bank sync (savings book, a second bank) or as a fallback: pick the account and the file,
 * see what is new, import. Lines that are already there are skipped, never booked twice. The dummy brings two fixed lines.
 */
function ImportStatement({ ledger, account, onClose }: { ledger: Ledger; account: string; onClose: () => void }) {
  const accounts = ledger.accounts.filter((a) => !a.archived && a.kind !== 'bar')
  const [acc, setAcc] = useState(accounts.some((a) => a.id === account) ? account : '')
  const [file, setFile] = useState<PickedFile | null>(null)
  const { guarded } = useSession()
  const rows = [
    { date: '2026-10-31', text: 'Habenzinsen 3. Quartal', amount: 18.4 },
    { date: '2026-10-31', text: 'Kontoführung Oktober', amount: -6.9 },
  ]
  const known = 3
  return (
    <Drawer open title="Kontoauszug importieren" onClose={onClose}
      footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!acc || !file} onClick={() => guarded('billing.bank.manage', () => { rows.forEach((r) => ledger.addLine({ accountId: acc, ...r })); ledger.notify(`${rows.length} Umsätze importiert, ${known} schon vorhanden`); onClose() })}>{rows.length} Umsätze importieren</Button></div>}>
      <div className="space-y-4 text-sm">
        <Field label="Konto"><select aria-label="Konto" value={acc} onChange={(e) => setAcc(e.target.value)} className={`${field} w-full`}><option value="">Bitte wählen</option>{accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></Field>
        <Field label="Datei (CAMT.053, MT940 oder CSV)"><FilePick file={file} onPick={setFile} /></Field>
        {acc && file && (
          <div className="rounded-xl border border-line">
            <div className="border-b border-line bg-slate-50 px-3 py-1.5 text-xs font-medium text-muted">{rows.length} neu · {known} schon vorhanden, werden übersprungen</div>
            <ul className="divide-y divide-line">
              {rows.map((r) => <li key={r.text} className="flex items-center gap-3 px-3 py-1.5"><span className="w-16 shrink-0 text-xs text-muted">{dmy(r.date)}</span><span className="min-w-0 flex-1 truncate">{r.text}</span><span className={clsx('tabular-nums', r.amount < 0 ? 'text-bad' : 'text-ok')}>{eur(r.amount)}</span></li>)}
            </ul>
          </div>
        )}
      </div>
    </Drawer>
  )
}

/**
 * The safe suggestions at a glance: nothing is booked before the list was seen. Untick what does not fit, or change a booking directly
 * ("Ändern" opens it; once it is booked differently it leaves the list). A transfer between own accounts links (or creates) its counter booking.
 */
function BulkConfirm({ items, ledger, onEdit, onClose }: { items: { line: BankLine; target: NonNullable<BankLine['suggestion']>['target'] }[]; ledger: Ledger; onEdit: (lineId: string) => void; onClose: () => void }) {
  const { persona } = useApp()
  const { guarded } = useSession()
  const [off, setOff] = useState<string[]>([])
  const picked = items.filter((i) => !off.includes(i.line.id))
  const toggle = (id: string) => setOff(off.includes(id) ? off.filter((x) => x !== id) : [...off, id])
  const confirm = () => guarded('billing.bank.manage', () => {
    const transfers = picked.filter((i) => i.target.kind === 'umbuchung')
    const rest = picked.filter((i) => i.target.kind !== 'umbuchung')
    const linked = new Set<string>()
    for (const i of transfers) {
      if (i.target.kind !== 'umbuchung' || linked.has(i.line.id)) continue
      const counter = counterCandidates(i.line, i.target.accountId, ledger)[0]?.id
      if (counter) linked.add(counter)
      ledger.bookTransferLine(i.line.id, i.target.accountId, counter)
    }
    recordPayouts(rest, ledger, members.find((m) => m.id === persona.memberId)?.name ?? '')
    if (rest.length > 0) ledger.assignMany(rest.map((i) => ({ lineId: i.line.id, target: i.target })))
    onClose()
  })
  return (
    <Drawer open title="Vorschläge übernehmen" onClose={onClose}
      footer={<Button variant="primary" size="lg" className="w-full" disabled={picked.length === 0} onClick={confirm}>{picked.length} von {items.length} zuordnen</Button>}>
      <div className="divide-y divide-line rounded-xl border border-line text-sm">
        {items.map(({ line: l, target }) => (
          <div key={l.id} className={clsx('flex items-center gap-3 px-3 py-2', off.includes(l.id) && 'bg-slate-50 opacity-60')}>
            <input type="checkbox" aria-label={`${l.text} zuordnen`} checked={!off.includes(l.id)} onChange={() => toggle(l.id)} />
            <div className="min-w-0 flex-1"><div className="font-medium leading-snug">{l.text}</div><div className="text-xs text-muted">{dmy(l.date)} · {ledger.label(target)}</div></div>
            <div className={clsx('shrink-0 font-semibold tabular-nums', l.amount < 0 ? 'text-bad' : 'text-ok')}>{eur(l.amount)}</div>
            <Button onClick={() => onEdit(l.id)}>Ändern</Button>
          </div>
        ))}
        {items.length === 0 && <p className="p-4 text-muted">Keine sicheren Vorschläge mehr.</p>}
      </div>
    </Drawer>
  )
}
