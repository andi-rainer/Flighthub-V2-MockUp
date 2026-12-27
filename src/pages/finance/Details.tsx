import { ArrowLeftRight, Download, Lock, Wand2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AUSLAGE_ID, CASH_ID, eur, members, type BankLine, type Receipt, type Split } from '../../data'
import { useSession } from '../../session/session'
import { ActionPanel, Badge, Banner, Button, Drawer, useConfirm } from '../../ui'
import { dmy } from '../manifest/data'
import { Field, field, useActor } from '../tickets/parts'
import { Assign, SplitsEditor } from './Assign'
import { ExpenseDrawer } from './Expense'
import { DayReportDrawer } from './DayReport'
import LineReceipts from './LineReceipts'
import { LinePicker, ReceiptPicker } from './ReceiptDialogs'
import { monthOf, type Ledger } from './ledger'
import { cashLack, confLabel, Dot, monthLabel, openReceiptFile } from './parts'
import { RuleForm } from './Rules'
import { ruleOf, useRules, type Rule } from './ruleStore'
import { counterOf, lineStatus, openOfReceipt, receiptsOf, STATUS } from './status'
import { useApp, type LogEntry } from '../../state'

/** What the detail pane shows: a booking, an invoice, or the assignment of an open booking. One at a time, so drawers never pile up. */
export type View = { line: string } | { invoice: string } | { assign: string }

/** The one place that opens booking, invoice and assignment. Bookings and invoices lead to each other through `show`. */
export function useDetail(ledger: Ledger) {
  const [view, setView] = useState<View | null>(null)
  const may = useApp().can('billing.bank.manage')
  const close = () => setView(null)
  let node: ReactNode = null
  if (view && 'invoice' in view) {
    const r = ledger.receipts.find((x) => x.id === view.invoice)
    if (r) node = <InvoiceDrawer key={r.id} receipt={r} ledger={ledger} show={setView} onClose={close} />
  } else if (view) {
    const id = 'line' in view ? view.line : view.assign
    const l = ledger.lines.find((x) => x.id === id)
    if (l) node = may && ('assign' in view || !ledger.done[l.id]) ? <Assign key={l.id} line={l} ledger={ledger} onClose={close} /> : <LineDrawer key={l.id} line={l} ledger={ledger} show={setView} onClose={close} />
  }
  return { show: setView, node }
}

const Head = ({ children }: { children: ReactNode }) => <div className="mb-1.5 text-sm font-semibold">{children}</div>

/**
 * A booking that is booked: its text and cost centers can still change while the period is open, its invoices can be swapped. Once the
 * period is released it is only read.
 */
function LineDrawer({ line, ledger, show, onClose }: { line: BankLine; ledger: Ledger; show: (v: View) => void; onClose: () => void }) {
  const actor = useActor()
  const { guarded } = useSession()
  const target = ledger.done[line.id]
  const { can } = useApp()
  const may = can('billing.bank.manage')
  const locked = ledger.isLocked(line.date)
  /** Read only: the month is released, or whoever looks may not book. */
  const ro = locked || !may
  const period = ledger.released[monthOf(line.date)]
  const status = lineStatus(line, ledger)
  const [hidden, setHidden] = useState(false)
  const [text, setText] = useState(line.bookingText ?? '')
  const [splits, setSplits] = useState<Split[] | null>(null)
  const editable = target && (target.kind === 'buchung' || target.kind === 'auslage') ? target : undefined
  const cur = editable ? (splits ?? editable.splits) : undefined
  const type = line.amount < 0 ? 'Kosten' : 'Ertrag'
  const ccs = ledger.costCenters.filter((c) => !c.archived)
  const cats = ledger.categories.filter((c) => !c.archived && !c.internal && c.type === type)
  const splitsChanged = !!cur && !!editable && JSON.stringify(cur) !== JSON.stringify(editable.splits)
  const splitsValid = !cur || (cur.reduce((n, s) => n + s.percent, 0) === 100 && cur.every((s) => s.costCenterId && s.categoryId))
  const changed = text.trim() !== (line.bookingText ?? '') || splitsChanged
  const save = () => { guarded('billing.bank.manage', () => ledger.editLine(line.id, { bookingText: text, splits: splitsChanged ? cur : undefined }, actor)); onClose() }
  const counter = counterOf(line, ledger)
  const rule = ruleOf(line, useRules())
  const [ruleForm, setRuleForm] = useState<Partial<Rule> | null>(null)
  /** [Entwurf] A rule from this booking: the supplier (or the bank text up to the dash) as the condition, its target as the suggestion. */
  const ruleFromLine = (): Partial<Rule> | null => {
    const supplier = receiptsOf(line, ledger)[0]?.supplier
    const match = supplier ?? line.text.split(' – ')[0].replace(/^ÜW (an )?/, '').trim()
    const t = target
    const rt: Rule['target'] | null = t?.kind === 'buchung' ? t : t?.kind === 'umbuchung' ? { kind: 'umbuchung', accountId: t.accountId } : t?.kind === 'konto' ? t : null
    return rt && { match, name: match, dir: line.amount < 0 ? 'aus' : 'ein', target: rt, supplier }
  }
  const draftRule = rule ? null : ruleFromLine()
  // What a closed month holds stays as it is: the correction is booked into the first open month. A booked Auslage is taken back as a whole.
  const gone = ledger.cancelled[line.id]
  const isExpense = line.accountId === AUSLAGE_ID
  const correctable = can('billing.bank.manage') && (isExpense ? !gone : locked && target?.kind === 'buchung')
  const [fixing, setFixing] = useState<Split[] | null>(null)
  const [why, setWhy] = useState('')
  const fixValid = isExpense || (!!fixing && fixing.reduce((n, s) => n + s.percent, 0) === 100 && fixing.every((s) => s.costCenterId && s.categoryId))
  const fix = () => {
    guarded('billing.bank.manage', () => (isExpense ? ledger.cancelExpense(line.id, why.trim(), actor) : ledger.correctLine(line.id, fixing!, why.trim(), actor)))
    setFixing(null); setWhy('')
  }

  return (
    <>
      <div className={hidden ? 'hidden' : undefined}>
      <Drawer open={!ruleForm} title="Buchung" size="md" onClose={onClose}
        footer={ro || !changed ? <div className="flex justify-between gap-2">{correctable && !fixing ? <Button onClick={() => setFixing(editable?.splits ?? [])}>{isExpense ? 'Auslage stornieren' : 'Stornieren und neu buchen'}</Button> : <span />}<Button onClick={onClose}>Schließen</Button></div> : <div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!splitsValid} onClick={save}>Änderungen speichern</Button></div>}>
        <div className="space-y-5 text-sm">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><div className="text-xs text-muted">{ledger.numbers[line.id]} · {dmy(line.date)} · {ledger.accountName(line.accountId)}</div><div className="mt-0.5">{line.text}</div></div>
              <div className={`shrink-0 text-lg font-semibold tabular-nums ${line.amount < 0 ? 'text-bad' : 'text-ok'}`}>{eur(line.amount)}</div>
            </div>
            <div className="mt-2"><Badge tone={STATUS[status].tone}>{status === 'gesperrt' && <Lock size={11} className="mr-1" />}{STATUS[status].label}</Badge></div>
          </div>

          {locked && period && <Banner><Lock size={14} className="mr-1.5 inline" />{monthLabel(monthOf(line.date))} ist freigegeben (von {period.by} am {dmy(period.at)}). Die Buchung ist gesperrt.</Banner>}

          {gone && <Banner>Storniert am {dmy(gone.at)} von {gone.by}: {gone.reason}</Banner>}
          {fixing && (
            <ActionPanel danger={isExpense} title={isExpense ? `Auslage über ${eur(-line.amount)} stornieren` : 'Stornieren und neu buchen'} confirm={isExpense ? 'Stornieren' : `${eur(Math.abs(line.amount))} neu buchen`} disabled={!why.trim() || !fixValid} onCancel={() => setFixing(null)} onConfirm={fix}>
              {!isExpense && <SplitsEditor type={type} splits={fixing} amount={line.amount} ccs={ccs} cats={cats} onChange={setFixing} />}
              <label className="block font-medium">Grund<input value={why} onChange={(e) => setWhy(e.target.value)} className={`${field} mt-1 w-full font-normal`} /></label>
            </ActionPanel>
          )}

          <Field label="Buchungstext"><input aria-label="Buchungstext" disabled={ro} value={text} placeholder={line.text} onChange={(e) => setText(e.target.value)} className={`${field} w-full disabled:bg-slate-50`} /></Field>

          <div>
            <Head>Gebucht auf</Head>
            {cur && !ro ? (
              <SplitsEditor type={type} splits={cur} amount={line.amount} ccs={ccs} cats={cats} onChange={setSplits} />
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">{target ? <><Badge>{ledger.kindOf(target)}</Badge><span className="min-w-0">{ledger.label(target)}</span></> : <span className="text-muted">Noch nicht zugeordnet</span>}</div>
            )}
            {counter && (
              <button onClick={() => show({ line: counter.id })} className="mt-1.5 flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-left hover:border-brand">
                <ArrowLeftRight size={14} className="shrink-0 text-muted" />
                <span className="min-w-0 flex-1"><span className="block text-xs text-muted">Gegenbuchung · {dmy(counter.date)} · {ledger.accountName(counter.accountId)}</span><span className="block truncate">{counter.bookingText ?? counter.text}</span></span>
                <span className={`font-medium tabular-nums ${counter.amount < 0 ? 'text-bad' : 'text-ok'}`}>{eur(counter.amount)}</span>
              </button>
            )}
            {!may ? null : rule ? <button onClick={() => setRuleForm(rule)} className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted hover:text-brand"><Wand2 size={12} /> Regel „{rule.name}“</button>
              : draftRule && !locked && <button onClick={() => setRuleForm(draftRule)} className="mt-1.5 inline-flex items-center gap-1 text-xs text-brand"><Wand2 size={12} /> Regel aus dieser Buchung erstellen</button>}
          </div>

          <LineReceipts line={line} ledger={ledger} locked={locked} booked={!!target} onInvoice={(id) => show({ invoice: id })} onDialog={setHidden} />

          {line.check && <div className={`rounded-lg px-3 py-2 text-xs ${line.check.tone === 'ok' ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-amber-900'}`}><b>KI-Abgleich mit dem Bordbuch:</b> {line.check.text}{line.check.lines && <> ({line.check.lines.join('; ')})</>}</div>}

          {(ledger.log[line.id] ?? []).length > 0 && (
            <div>
              <Head>Änderungen</Head>
              <ul className="space-y-1 text-xs text-muted">{ledger.log[line.id].map((e, i) => <li key={i}>{dmy(e.at)} · {e.by}: {e.text}</li>)}</ul>
            </div>
          )}
        </div>
      </Drawer>
      </div>
      {ruleForm && <RuleForm ledger={ledger} rule={ruleForm} onClose={() => setRuleForm(null)} />}
    </>
  )
}

/** An invoice: its data and file, where it is coded, and the booking that paid it (or the wait for it). */
function InvoiceDrawer({ receipt: r, ledger, show, onClose }: { receipt: Receipt; ledger: Ledger; show: (v: View) => void; onClose: () => void }) {
  const cf = useConfirm()
  const actor = useActor()
  const [picking, setPicking] = useState(false)
  // With several invoices on the booking, releasing one opens its receipts: the rest must still add up exactly.
  const [editing, setEditing] = useState(false)
  const [expense, setExpense] = useState(false)
  const dayReport = r.source === 'Kassa' ? ledger.dayReports.find((d) => d.receiptId === r.id) : undefined
  const [report, setReport] = useState(false)
  const { can, entries } = useApp()
  const { guarded } = useSession()
  const may = can('billing.bank.manage')
  const [mode, setMode] = useState<'' | 'teil' | 'strittig'>('')
  const [partLine, setPartLine] = useState('')
  const [why, setWhy] = useState('')
  const restOpen = openOfReceipt(r)
  const partLines = ledger.lines.filter((l) => l.amount < 0 && !ledger.done[l.id] && -l.amount < restOpen + 0.004 && !ledger.receipts.some((x) => x.lineId === l.id))
  const line = ledger.lines.find((l) => l.id === r.lineId)
  const locked = !!line && ledger.isLocked(line.date)
  const booked = !!line && !!ledger.done[line.id]
  // An Auslage handed in and not decided yet: the treasurer codes it in the check, nothing is paid by the club's accounts.
  const request = !line ? ledger.expenseOf(r.id) : undefined
  const coding = ledger.codingOfReceipt(r)
  const own = r.splits?.[0]
  const set = (p: Partial<Split>) => ledger.patchReceipt(r.id, { splits: [{ costCenterId: own?.costCenterId ?? '', categoryId: own?.categoryId ?? '', percent: 100, ...p }] })
  const ccs = ledger.costCenters.filter((c) => !c.archived)
  const cats = ledger.categories.filter((c) => !c.archived && !c.internal && c.type === 'Kosten')
  const name = (id: string) => ledger.costCenters.find((c) => c.id === id)?.name ?? '?'
  const catName = (id: string) => ledger.categories.find((c) => c.id === id)?.name ?? '?'

  return (
    <>
      <Drawer open={!picking && !editing && !expense && !report} title="Rechnung" onClose={onClose} footer={<div className="flex justify-end"><Button onClick={onClose}>Schließen</Button></div>}>
        <div className="space-y-5 text-sm">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><div className="font-medium">{r.supplier}{r.amount < 0 && <span className="ml-2 align-middle"><Badge tone="neutral">Gutschrift</Badge></span>}</div><div className="text-xs text-muted">{r.number ? `${r.amount < 0 ? 'Gutschrift' : 'Rechnung'} ${r.number} · ` : ''}{dmy(r.date)} · {r.source}{r.due ? ` · Zahlungsziel ${dmy(r.due)}` : ''}</div></div>
              <div className="shrink-0 text-lg font-semibold tabular-nums">{eur(r.amount)}</div>
            </div>
            <button onClick={() => (dayReport ? setReport(true) : openReceiptFile(r.name))} className="mt-2 inline-flex items-center gap-1.5 text-brand hover:underline"><Download size={14} /> {r.name}</button>
            {r.note && <div className="mt-1 text-xs text-muted">{r.note}</div>}
          </div>
          {r.disputed && <Banner>Strittig: {r.disputed} {may && <button className="ml-2 font-medium underline" onClick={() => ledger.patchReceipt(r.id, { disputed: undefined })}>Geklärt</button>}</Banner>}
          {r.items && <ItemCheck items={r.items} entries={entries} />}
          {!line && !request && may && <label className="flex items-center justify-between gap-3"><span className="font-medium">Zahlungsziel</span><input type="date" value={r.due ?? ''} onChange={(e) => ledger.patchReceipt(r.id, { due: e.target.value || undefined })} className={`${field} w-40`} /></label>}

          <div>
            <Head>Kostenstelle</Head>
            {request ? (
              <div className="rounded-lg border border-line px-3 py-2 text-muted">{request.status === 'abgelehnt' ? 'Abgelehnt, nicht gebucht.' : 'Wird bei der Prüfung der Auslage gewählt.'}</div>
            ) : booked ? (
              coding.length > 0
                ? <ul className="space-y-1">{coding.map((c, i) => <li key={i} className="flex items-center justify-between rounded-lg border border-line px-3 py-2"><span>{name(c.costCenterId)} · {catName(c.categoryId)}</span><span className="tabular-nums text-muted">{eur(c.amount)}</span></li>)}</ul>
                : <div className="rounded-lg border border-line px-3 py-2 text-muted">Die Buchung ist keiner Kostenstelle zugeordnet.</div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <select aria-label="Kostenstelle" disabled={!may} value={own?.costCenterId ?? ''} onChange={(e) => set({ costCenterId: e.target.value })} className={field}><option value="">Noch offen</option>{ccs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <select aria-label="Kostenart" disabled={!may} value={own?.categoryId ?? ''} onChange={(e) => set({ categoryId: e.target.value })} className={field}><option value="">Noch offen</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              </div>
            )}
          </div>

          <div>
            <Head>Buchung</Head>
            {line ? (
              <div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2">
                {locked && <Lock size={14} className="shrink-0 text-muted" />}
                <button onClick={() => show({ line: line.id })} className="min-w-0 flex-1 text-left"><span className="block text-xs text-muted">{dmy(line.date)} · {ledger.accountName(line.accountId)}</span><span className="block truncate hover:text-brand">{line.bookingText ?? line.text}</span></button>
                <span className="font-medium tabular-nums">{eur(line.amount)}</span>
                {!locked && may && (receiptsOf(line, ledger).length > 1 || (ledger.diffs[line.id] ?? []).length > 0
                  ? <button onClick={() => setEditing(true)} className="text-xs text-muted hover:text-ink">Belege ändern</button>
                  : <button onClick={() => cf.ask({ title: 'Rechnung lösen?', lines: [`${r.supplier}${r.number ? ` · ${r.number}` : ''}: ${eur(r.amount)}`, `von der Buchung „${line.bookingText ?? line.text}“ vom ${dmy(line.date)}`], confirm: 'Lösen', run: () => ledger.setLineReceipts(line.id, [], actor) })} className="text-xs text-muted hover:text-ink">Lösen</button>)}
              </div>
            ) : request ? (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line px-3 py-2">
                <Badge tone={request.status === 'abgelehnt' ? 'bad' : 'info'}>{request.status === 'abgelehnt' ? 'Auslage abgelehnt' : 'Auslage zur Prüfung'}</Badge>
                <span className="min-w-0 flex-1 text-xs text-muted">{members.find((m) => m.id === request.memberId)?.name} · eingereicht {dmy(request.submitted)}{request.rejectReason ? ` · ${request.rejectReason}` : ''}</span>
                <Link to={`/finanzen?tab=auslagen&ansicht=${request.status === 'abgelehnt' ? 'abgelehnt' : 'pruefung'}`} className="text-sm font-medium text-brand hover:underline">Zu den Auslagen</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {(r.parts ?? []).map((p) => { const l = ledger.lines.find((x) => x.id === p.lineId); return l && <button key={p.lineId} onClick={() => show({ line: l.id })} className="flex w-full justify-between rounded-lg border border-line px-3 py-2 text-left hover:border-brand"><span>Teilzahlung {dmy(l.date)} <span className="text-muted">{ledger.numbers[l.id]}</span></span><span className="tabular-nums">{eur(p.amount)}</span></button> })}
                <div className="flex items-center gap-2"><Badge tone="warn">{r.parts?.length ? `Offen ${eur(restOpen)}` : 'Abbuchung offen'}</Badge>{r.suggestion && <span className="flex items-center gap-1.5 text-xs text-muted"><Dot c={r.suggestion.confidence} />{confLabel(r.suggestion.confidence)} · {r.suggestion.why}</span>}</div>
                {may && <div className="flex flex-wrap gap-2">
                  <Button variant="primary" onClick={() => setPicking(true)}>Zuordnen</Button>
                  {!r.suggestion && r.amount > 0 && !cashLack(ledger, CASH_ID, r.amount) && <Button onClick={() => cf.ask({ title: 'Bar aus der Kassa bezahlt?', lines: [`${r.supplier}${r.number ? ` · ${r.number}` : ''}: ${eur(r.amount)}`, 'Die Kassa wird um den Betrag weniger.'], confirm: `${eur(r.amount)} buchen`, run: () => guarded('billing.bank.manage', () => { ledger.createCashLine(r.id); onClose() }) })}>Bar bezahlt (Kassa)</Button>}
                  <Button onClick={() => setExpense(true)}>Privat bezahlt (Auslage)</Button>
                  {r.amount > 0 && <Button onClick={() => setMode('teil')}>Teilzahlung</Button>}
                  {!r.disputed && <Button onClick={() => setMode('strittig')}>Strittig</Button>}
                </div>}
                {mode === 'teil' && (
                  <ActionPanel title="Teilzahlung" confirm="Zuordnen" disabled={!partLine || !own?.costCenterId || !own.categoryId} onCancel={() => setMode('')}
                    onConfirm={() => guarded('billing.bank.manage', () => { ledger.assign(partLine, { kind: 'buchung', splits: r.splits! }); ledger.payPart(r.id, partLine, actor); setMode(''); setPartLine('') })}>
                    <select aria-label="Buchung der Teilzahlung" value={partLine} onChange={(e) => setPartLine(e.target.value)} className={`${field} w-full`}>
                      <option value="">{partLines.length ? 'Buchung wählen' : 'Keine offene Abbuchung bis zu diesem Betrag'}</option>
                      {partLines.map((l) => <option key={l.id} value={l.id}>{dmy(l.date)} · {l.text} · {eur(l.amount)}</option>)}
                    </select>
                    {(!own?.costCenterId || !own.categoryId) && <p className="text-xs text-amber-900">Zuerst die Kostenstelle der Rechnung wählen.</p>}
                  </ActionPanel>
                )}
                {mode === 'strittig' && (
                  <ActionPanel title="Rechnung als strittig kennzeichnen" confirm="Kennzeichnen" disabled={!why.trim()} onCancel={() => setMode('')} onConfirm={() => { ledger.patchReceipt(r.id, { disputed: why.trim() }); setMode(''); setWhy('') }}>
                    <label className="block font-medium">Grund<input value={why} onChange={(e) => setWhy(e.target.value)} className={`${field} mt-1 w-full font-normal`} /></label>
                  </ActionPanel>
                )}
              </div>
            )}
          </div>
        </div>
      </Drawer>
      {cf.dialog}
      <LinePicker receipt={picking ? r : null} ledger={ledger} onClose={() => setPicking(false)} />
      <ReceiptPicker line={editing && line ? line : null} ledger={ledger} onClose={() => setEditing(false)} />
      {expense && <ExpenseDrawer ledger={ledger} from={r} onClose={() => setExpense(false)} />}
      {report && dayReport && <DayReportDrawer report={dayReport} onClose={() => setReport(false)} />}
    </>
  )
}

/** A collective invoice of an airport, line by line against the Bordbuch: the same day and aircraft, the same number of landings. */
function ItemCheck({ items, entries }: { items: NonNullable<Receipt['items']>; entries: LogEntry[] }) {
  const rows = items.map((i) => {
    const flown = entries.filter((e) => e.aircraft === i.reg && e.date === dmy(i.date))
    const landings = flown.reduce((n, e) => n + e.landings, 0)
    const billed = Number(i.text.match(/\d+/)?.[0] ?? 0)
    return { i, problem: !flown.length ? 'kein Flug im Bordbuch' : landings !== billed ? `Bordbuch: ${landings} Landungen` : '' }
  })
  const bad = rows.filter((x) => x.problem).length
  return (
    <div>
      <Head>Abgleich mit dem Bordbuch {bad > 0 ? <Badge tone="warn">{bad} {bad === 1 ? 'Abweichung' : 'Abweichungen'}</Badge> : <Badge tone="ok">stimmt überein</Badge>}</Head>
      <div className="divide-y divide-line rounded-lg border border-line">
        {rows.map(({ i, problem }, k) => (
          <div key={k} className="grid grid-cols-[5.5rem_4.5rem_minmax(0,1fr)_auto] gap-x-2 px-3 py-1.5">
            <span className="tabular-nums text-muted">{dmy(i.date)}</span><span>{i.reg}</span><span>{i.text}{problem && <span className="block text-xs font-medium text-amber-900">{problem}</span>}</span><span className="tabular-nums">{eur(i.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
