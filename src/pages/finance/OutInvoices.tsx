import clsx from 'clsx'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PrintFrame, { PRINT_PAGE } from '../../PrintFrame'
import { eur, members } from '../../data'
import MemberPicker from '../../MemberPicker'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { ActionPanel, Badge, Button, Card, Drawer, field, Segmented, usePaging } from '../../ui'
import { dmy } from '../manifest/data'
import LetterHead, { LetterFoot } from '../members/LetterHead'
import { addDays, PAY_DAYS } from './dunning'
import type { Ledger } from './ledger'
import { OUT_STATE, outOpen, outPaid, outState, outTotal, seedCustomers, type Customer, type OutInvoice } from './outgoing'
import { cents, euros } from './parts'

const COLS = 'md:grid-cols-[8rem_5.5rem_minmax(0,1.3fr)_minmax(0,1.6fr)_6.5rem_6.5rem_9rem]'
type Filter = 'alle' | 'offen' | 'bezahlt' | 'gutschrift'

/** The invoices the club writes. What was issued is never changed: a Gutschrift with its own number corrects it. */
export default function OutInvoices({ ledger }: { ledger: Ledger }) {
  const { can } = useApp()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('alle')
  const [creating, setCreating] = useState(false)
  const openNo = params.get('nr')
  const show = (no: string | null) => setParams(no ? { tab: 'ausgang', nr: no } : { tab: 'ausgang' }, { replace: true })
  const open = ledger.invoices.filter((i) => outOpen(i) > 0)
  const fits = (i: OutInvoice) => {
    const s = outState(i, TODAY_ISO)
    return (filter === 'alle' || (filter === 'offen' ? outOpen(i) > 0 : s === filter)) && `${i.no} ${i.customer} ${i.items.map((x) => x.text).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase())
  }
  const rows = ledger.invoices.filter(fits).sort((a, b) => b.no.localeCompare(a.no))
  const paging = usePaging(rows, `${q}|${filter}`)
  const current = ledger.invoices.find((i) => i.no === openNo)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Rechnung suchen" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nummer, Kunde oder Text suchen" className={`${field} w-72`} />
        <Segmented<Filter> value={filter} onChange={setFilter} options={[{ value: 'alle', label: 'Alle' }, { value: 'offen', label: `Offen (${open.length})` }, { value: 'bezahlt', label: 'Bezahlt' }, { value: 'gutschrift', label: 'Gutschriften' }]} />
        <span className="text-sm text-muted">{eur(open.reduce((n, i) => n + outOpen(i), 0))} offen</span>
        {can('billing.bank.manage') && <Button variant="primary" className="ml-auto" onClick={() => setCreating(true)}><Plus size={16} /> Rechnung schreiben</Button>}
      </div>
      <Card className="overflow-hidden">
        <div className={clsx('hidden gap-x-3 border-b border-line bg-slate-50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted md:grid', COLS)}>
          <span>Nummer</span><span>Datum</span><span>Kunde</span><span>Leistung</span><span className="text-right">Betrag</span><span className="text-right">Offen</span><span>Status</span>
        </div>
        <div className="divide-y divide-line text-sm">
          {paging.rows.map((i) => { const s = OUT_STATE[outState(i, TODAY_ISO)]; return (
            <div key={i.no} onClick={() => show(i.no)} className={clsx('grid cursor-pointer items-center gap-x-3 px-4 py-2 hover:bg-slate-50', COLS)}>
              <span className="font-medium tabular-nums">{i.no}</span><span className="tabular-nums text-muted">{dmy(i.date)}</span>
              <span className="truncate">{i.customer}</span><span className="truncate text-muted">{i.items.map((x) => x.text).join(', ')}</span>
              <span className="tabular-nums md:text-right">{eur(outTotal(i))}</span><span className="tabular-nums md:text-right">{outOpen(i) > 0 ? eur(outOpen(i)) : ''}</span>
              <span><Badge tone={s.tone}>{s.label}</Badge></span>
            </div>
          ) })}
          {rows.length === 0 && <p className="p-6 text-center text-muted">Keine Rechnung.</p>}
        </div>
        {paging.bar}
      </Card>
      {current && <InvoiceView key={current.no} invoice={current} ledger={ledger} onClose={() => show(null)} onShow={show} />}
      {creating && <NewInvoice ledger={ledger} onClose={() => setCreating(false)} onDone={(no) => { setCreating(false); show(no) }} />}
    </div>
  )
}

function InvoiceView({ invoice: i, ledger, onClose, onShow }: { invoice: OutInvoice; ledger: Ledger; onClose: () => void; onShow: (no: string) => void }) {
  const { can } = useApp()
  const { guarded } = useSession()
  const [mode, setMode] = useState<'' | 'zahlung' | 'storno'>('')
  const [how, setHow] = useState<'bank' | 'cash' | 'card'>('bank')
  const [lineId, setLineId] = useState('')
  const open = outOpen(i)
  const [amount, setAmount] = useState(euros(Math.round(open * 100)))
  const [reason, setReason] = useState('')
  // Incoming bank lines that are not assigned yet; the ones that name the invoice or fit the amount come first.
  const rank = (l: { text: string; amount: number }) => Number(l.text.includes(i.no)) * 2 + Number(Math.abs(l.amount - open) < 0.005)
  const lines = ledger.lines.filter((l) => l.amount > 0 && !ledger.done[l.id] && l.amount <= open + 0.004 && ledger.accounts.find((a) => a.id === l.accountId)?.kind === 'bank').sort((a, b) => rank(b) - rank(a))
  const value = how === 'bank' ? lines.find((l) => l.id === lineId)?.amount ?? 0 : cents(amount) / 100
  const may = can('billing.bank.manage') && !i.creditFor && !i.cancelledBy
  return (
    <Drawer open title={`${i.creditFor ? 'Gutschrift' : 'Rechnung'} ${i.no}`} onClose={onClose}
      footer={may && !mode ? <div className="flex justify-between gap-2"><Button onClick={() => setMode('storno')}>{outPaid(i) > 0 ? 'Gutschrift erstellen' : 'Stornieren'}</Button>{open > 0 && <Button variant="primary" onClick={() => setMode('zahlung')}>Zahlung buchen</Button>}</div> : undefined}>
      <div className="space-y-4 text-sm">
        {mode === 'zahlung' && (
          <ActionPanel title="Zahlung buchen" confirm={value > 0 ? `${eur(value)} buchen` : 'Buchen'} disabled={!(value > 0) || value > open + 0.004} onCancel={() => setMode('')}
            onConfirm={() => { guarded('billing.bank.manage', () => ledger.payInvoice({ no: i.no, amount: value, method: how, lineId: how === 'bank' ? lineId : undefined, date: TODAY_ISO })); setMode('') }}>
            <Segmented value={how} onChange={setHow} options={[{ value: 'bank', label: 'Bankzeile' }, { value: 'cash', label: 'Bar' }, { value: 'card', label: 'Karte' }]} />
            {how === 'bank' ? (
              <select aria-label="Bankzeile" value={lineId} onChange={(e) => setLineId(e.target.value)} className={`${field} w-full`}>
                <option value="">{lines.length ? 'Bankzeile wählen' : 'Keine passende offene Bankzeile'}</option>
                {lines.map((l) => <option key={l.id} value={l.id}>{dmy(l.date)} · {l.text} · {eur(l.amount)}</option>)}
              </select>
            ) : <label className="block font-medium">Betrag (€)<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={`${field} mt-1 w-full tabular-nums`} /></label>}
          </ActionPanel>
        )}
        {mode === 'storno' && (
          <ActionPanel danger title={`${i.no} mit Gutschrift ausgleichen`} confirm={`Gutschrift über ${eur(outTotal(i))}`} disabled={!reason.trim()} onCancel={() => setMode('')}
            onConfirm={() => { guarded('billing.bank.manage', () => ledger.cancelInvoice(i.no, reason.trim())); setMode('') }}>
            <label className="block font-medium">Grund<input value={reason} onChange={(e) => setReason(e.target.value)} className={`${field} mt-1 w-full`} /></label>
          </ActionPanel>
        )}
        {(i.creditFor || i.cancelledBy) && <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2"><span>{i.creditFor ? `Zu Rechnung ${i.creditFor}` : `Ausgeglichen mit Gutschrift ${i.cancelledBy}`}{i.reason && <span className="text-muted"> · {i.reason}</span>}</span><button className="text-brand hover:underline" onClick={() => onShow((i.creditFor ?? i.cancelledBy)!)}>Öffnen</button></div>}
        {i.payments.length > 0 && (
          <div className="divide-y divide-line rounded-lg border border-line">
            {i.payments.map((p, k) => <div key={k} className="flex justify-between px-3 py-1.5"><span>{dmy(p.date)} · {p.how}{p.lineId && ledger.numbers[p.lineId] && <span className="text-muted"> · {ledger.numbers[p.lineId]}</span>}</span><span className="tabular-nums">{eur(p.amount)}</span></div>)}
            {open > 0 && <div className="flex justify-between px-3 py-1.5 font-medium"><span>Noch offen, fällig {dmy(i.due)}</span><span className="tabular-nums">{eur(open)}</span></div>}
          </div>
        )}
        <InvoiceSheet invoice={i} />
      </div>
    </Drawer>
  )
}

/** The invoice as the customer gets it, in the design of the club. */
function InvoiceSheet({ invoice: i }: { invoice: OutInvoice }) {
  const { branding, club, country } = useApp()
  const address = seedCustomers.find((c) => c.name === i.customer)?.address
  return (
    <PrintFrame name={`${i.creditFor ? 'Gutschrift' : 'Rechnung'} ${i.no} ${i.customer}`}>
      <div {...PRINT_PAGE} className="rounded-xl border border-line bg-white p-5 text-sm shadow-sm">
        <LetterHead design={branding} />
        <div className="mt-4 flex items-start justify-between gap-4">
          <div><div className="font-medium">{i.customer}</div>{address && <div className="text-xs text-muted">{address}</div>}</div>
          <div className="text-right"><div className="font-semibold">{i.creditFor ? 'Gutschrift' : 'Rechnung'}</div><div className="text-xs text-muted">{i.no} · {dmy(i.date)}</div>{i.creditFor && <div className="text-xs text-muted">zu {i.creditFor}</div>}</div>
        </div>
        <table className="mt-4 w-full text-xs">
          <tbody className="divide-y divide-line">
            {i.items.map((x, k) => <tr key={k}><td className="py-1.5">{x.text}</td><td className="py-1.5 text-right tabular-nums">{eur(x.amount)}</td></tr>)}
            <tr className="font-semibold"><td className="py-2">Summe</td><td className="py-2 text-right tabular-nums">{eur(outTotal(i))}</td></tr>
          </tbody>
        </table>
        {!i.creditFor && <p className="mt-3 text-xs">Zahlbar bis {dmy(i.due)} auf IBAN {club.iban}, Verwendungszweck {i.no}.</p>}
        <p className="mt-2 text-xs text-muted">{country.invoiceNote}</p>
        <div className="mt-4 border-t border-line pt-2"><LetterFoot design={branding} /></div>
      </div>
    </PrintFrame>
  )
}

interface ItemDraft { key: number; text: string; amount: string; costCenterId: string; categoryId: string }
let customers: Customer[] = seedCustomers

function NewInvoice({ ledger, onClose, onDone }: { ledger: Ledger; onClose: () => void; onDone: (no: string) => void }) {
  const { guarded } = useSession()
  const [who, setWho] = useState<'kunde' | 'mitglied' | 'neu'>('kunde')
  const [name, setName] = useState('')
  const [memberId, setMemberId] = useState('')
  const [fresh, setFresh] = useState<Customer>({ name: '', email: '', address: '' })
  const empty = (key: number): ItemDraft => ({ key, text: '', amount: '', costCenterId: '', categoryId: '' })
  const [items, setItems] = useState<ItemDraft[]>([empty(0)])
  const [due, setDue] = useState(addDays(TODAY_ISO, PAY_DAYS))
  const patch = (key: number, p: Partial<ItemDraft>) => setItems(items.map((x) => (x.key === key ? { ...x, ...p } : x)))
  const total = items.reduce((n, x) => n + (cents(x.amount) || 0), 0) / 100
  const member = members.find((m) => m.id === memberId)
  const target = who === 'kunde' ? customers.find((c) => c.name === name) : who === 'neu' ? (fresh.name.trim() && /\S+@\S+/.test(fresh.email) ? fresh : undefined) : member && { name: member.name, email: '', address: '' }
  const ok = !!target && due >= TODAY_ISO && items.every((x) => x.text.trim() && cents(x.amount) > 0 && x.costCenterId && x.categoryId)
  const issue = () => guarded('billing.bank.manage', () => {
    if (!target) return
    if (who === 'neu') customers = [...customers.filter((c) => c.name !== fresh.name), fresh]
    onDone(ledger.addInvoice({ date: TODAY_ISO, due, customer: target.name, email: target.email || undefined, memberId: member && who === 'mitglied' ? member.id : undefined, source: 'hand', items: items.map((x) => ({ text: x.text.trim(), amount: cents(x.amount) / 100, costCenterId: x.costCenterId, categoryId: x.categoryId })) }))
  })
  return (
    <Drawer open size="xl" title="Rechnung schreiben" onClose={onClose} footer={<Button variant="primary" size="lg" className="w-full" disabled={!ok} onClick={issue}>{total > 0 ? `Rechnung über ${eur(total)} ausstellen und senden` : 'Rechnung ausstellen und senden'}</Button>}>
      <div className="space-y-5 text-sm">
        <section className="space-y-2">
          <h3 className="font-semibold">Kunde</h3>
          <Segmented value={who} onChange={setWho} options={[{ value: 'kunde', label: 'Gespeicherter Kunde' }, { value: 'mitglied', label: 'Mitglied' }, { value: 'neu', label: 'Neuer Kunde' }]} />
          {who === 'kunde' && <select aria-label="Kunde" value={name} onChange={(e) => setName(e.target.value)} className={`${field} w-full`}><option value="">Kunde wählen</option>{customers.map((c) => <option key={c.name}>{c.name}</option>)}</select>}
          {who === 'mitglied' && <MemberPicker ariaLabel="Mitglied" value={memberId || undefined} onChange={setMemberId} />}
          {who === 'neu' && <div className="grid gap-2 sm:grid-cols-3">{([['name', 'Name'], ['email', 'E-Mail'], ['address', 'Adresse']] as const).map(([k, label]) => <label key={k} className="block font-medium">{label}<input value={fresh[k]} onChange={(e) => setFresh({ ...fresh, [k]: e.target.value })} className={`${field} mt-1 w-full font-normal`} /></label>)}</div>}
        </section>
        <section className="space-y-2">
          <h3 className="font-semibold">Positionen</h3>
          {items.map((x) => (
            <div key={x.key} className="grid items-center gap-2 rounded-xl border border-line p-2 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_7rem_2.25rem]">
              <input aria-label="Leistung" placeholder="Leistung" value={x.text} onChange={(e) => patch(x.key, { text: e.target.value })} className={`${field} min-w-0`} />
              <select aria-label="Kostenstelle" value={x.costCenterId} onChange={(e) => patch(x.key, { costCenterId: e.target.value })} className={`${field} min-w-0`}><option value="">Kostenstelle</option>{ledger.costCenters.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select aria-label="Ertragsart" value={x.categoryId} onChange={(e) => patch(x.key, { categoryId: e.target.value })} className={`${field} min-w-0`}><option value="">Ertragsart</option>{ledger.categories.filter((c) => c.type === 'Ertrag' && !c.archived && !c.internal).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <input aria-label="Betrag" placeholder="0,00" inputMode="decimal" value={x.amount} onChange={(e) => patch(x.key, { amount: e.target.value })} className={`${field} text-right tabular-nums`} />
              {items.length > 1 && <button aria-label="Position entfernen" onClick={() => setItems(items.filter((y) => y.key !== x.key))} className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-slate-100"><X size={15} /></button>}
            </div>
          ))}
          <Button onClick={() => setItems([...items, empty(Math.max(...items.map((x) => x.key)) + 1)])}><Plus size={14} /> Position</Button>
        </section>
        <label className="block font-medium">Zahlbar bis<input type="date" value={due} min={TODAY_ISO} onChange={(e) => setDue(e.target.value)} className={`${field} mt-1 block`} /></label>
      </div>
    </Drawer>
  )
}
