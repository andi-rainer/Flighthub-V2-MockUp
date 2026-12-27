import clsx from 'clsx'
import { FileText, Plus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { eur } from '../../data'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Button, Card, Drawer, field, FilePick, Stat, type PickedFile } from '../../ui'
import { dmy } from '../manifest/data'
import { useReserve } from '../tickets/reserve'
import type { Ledger } from './ledger'
import { loanRest, monthInterest, type Loan } from './loans'
import { useOpenItems } from './OpenItems'
import { cents, openReceiptFile } from './parts'

/** What the club owns and owes today, and how much of the money is really free. */
export default function Assets({ ledger }: { ledger: Ledger }) {
  const { can, modules } = useApp()
  const r = useReserve()
  const items = useOpenItems()
  const [adding, setAdding] = useState(false)
  const [loan, setLoan] = useState<Loan | null>(null)
  const of = (f: (i: (typeof items)[number]) => boolean) => items.filter(f).reduce((n, i) => n + i.amount, 0)
  const claims = of((i) => i.dir === 'in' && i.kind !== 'gast')
  const bills = of((i) => i.kind === 'lieferant')
  const debt = ledger.loans.reduce((n, l) => n + loanRest(l), 0)
  // Ordered payouts are still part of the members' credit, so they are not counted twice.
  const own = r.money + claims, owed = bills + r.credit + r.liability + debt
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat compact label="Geld auf allen Konten" value={eur(r.money)} />
        <Stat compact label="Frei verfügbar" value={eur(r.free)} tone={r.free >= 0 ? 'ok' : 'bad'} hint="nach Guthaben der Mitglieder und Durchführungsreserve" />
        <Stat compact label="Vermögen nach Schulden" value={eur(own - owed)} tone={own - owed >= 0 ? 'ok' : 'bad'} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Block title="Besitz" total={own}>
          {ledger.accounts.filter((a) => !a.archived && Math.abs(ledger.balanceOf(a.id)) > 0.004).map((a) => <Item key={a.id} to={`/finanzen?tab=bank&konto=${a.id}`} label={a.name} value={ledger.balanceOf(a.id)} />)}
          <Item to="/finanzen?tab=offene" label="Forderungen" value={claims} />
        </Block>
        <Block title="Schulden und Verpflichtungen" total={owed}>
          <Item to="/finanzen?tab=konten" label="Guthaben der Mitglieder" value={r.credit} />
          <Item to="/finanzen?tab=offene&richtung=out" label="Offene Rechnungen" value={bills} />
          {modules.tandem && <Item to="/tickets?tab=gutscheine" label="Bezahlte Gutscheine und Tickets, nicht geflogen" hint={`${r.open} Sprünge, Durchführung kostet etwa ${eur(r.reserve)}`} value={r.liability} />}
          {ledger.loans.map((l) => <Item key={l.id} onClick={() => setLoan(l)} label={`Kredit ${l.purpose}`} hint={l.lender} value={loanRest(l)} />)}
        </Block>
      </div>
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2"><h2 className="font-semibold">Kredite</h2>{can('billing.bank.manage') && <Button onClick={() => setAdding(true)}><Plus size={15} /> Kredit</Button>}</div>
        <div className="divide-y divide-line text-sm">
          {ledger.loans.map((l) => (
            <button key={l.id} onClick={() => setLoan(l)} className="grid w-full items-center gap-x-3 px-4 py-2.5 text-left hover:bg-slate-50 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_6rem_8rem_8rem]">
              <span><span className="font-medium">{l.purpose}</span><span className="block text-xs text-muted">{l.lender}</span></span>
              <span className="text-muted">{dmy(l.from)} bis {dmy(l.to)}</span><span className="tabular-nums">{l.rate.toLocaleString('de-AT')} %</span>
              <span className="tabular-nums md:text-right">{eur(l.instalment)} <span className="text-xs text-muted">Rate</span></span>
              <span className="font-medium tabular-nums md:text-right">{eur(loanRest(l))}<span className="block text-xs font-normal text-muted">von {eur(l.amount)}</span></span>
            </button>
          ))}
          {ledger.loans.length === 0 && <p className="p-6 text-center text-muted">Kein laufender Kredit.</p>}
        </div>
      </Card>
      {loan && <LoanView loan={ledger.loans.find((l) => l.id === loan.id) ?? loan} ledger={ledger} onClose={() => setLoan(null)} />}
      {adding && <NewLoan ledger={ledger} onClose={() => setAdding(false)} />}
    </div>
  )
}

function Block({ title, total, children }: { title: string; total: number; children: ReactNode }) {
  return <Card className="self-start overflow-hidden"><div className="flex justify-between border-b border-line px-4 py-2 font-semibold"><span>{title}</span><span className="tabular-nums">{eur(total)}</span></div><div className="divide-y divide-line text-sm">{children}</div></Card>
}
function Item({ label, hint, value, to, onClick }: { label: string; hint?: string; value: number; to?: string; onClick?: () => void }) {
  const inner = <><span className="min-w-0 flex-1">{label}{hint && <span className="block text-xs text-muted">{hint}</span>}</span><span className={clsx('tabular-nums', value < 0 && 'text-bad')}>{eur(value)}</span></>
  const cls = 'flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-slate-50'
  return to ? <Link to={to} className={cls}>{inner}</Link> : <button onClick={onClick} className={cls}>{inner}</button>
}

function LoanView({ loan: l, ledger, onClose }: { loan: Loan; ledger: Ledger; onClose: () => void }) {
  const row = (a: string, b: ReactNode) => <div className="flex justify-between gap-3 px-3 py-2"><span className="text-muted">{a}</span><span className="text-right">{b}</span></div>
  return (
    <Drawer open title={`Kredit ${l.purpose}`} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <div className="divide-y divide-line rounded-xl border border-line">
          {row('Geldgeber', l.lender)}{row('Betrag', eur(l.amount))}{row('Laufzeit', `${dmy(l.from)} bis ${dmy(l.to)}`)}{row('Zinssatz', `${l.rate.toLocaleString('de-AT')} %`)}
          {row('Rate im Monat', eur(l.instalment))}{row('Nächste Rate, davon Zinsen', eur(monthInterest(l)))}{row('Reststand', <b>{eur(loanRest(l))}</b>)}
          {l.file && row('Vertrag', <button onClick={() => openReceiptFile(l.file!)} className="inline-flex items-center gap-1 text-brand hover:underline"><FileText size={14} />{l.file}</button>)}
        </div>
        <div>
          <div className="mb-1.5 font-semibold">Gebuchte Raten</div>
          <div className="divide-y divide-line rounded-xl border border-line">
            {l.paid.map((p) => <Link key={p.lineId} to={`/finanzen?tab=bank&line=${p.lineId}`} className="flex justify-between px-3 py-2 hover:bg-slate-50"><span>{dmy(p.date)} <span className="text-muted">{ledger.numbers[p.lineId]}</span></span><span className="tabular-nums">{eur(p.principal)} Tilgung · {eur(p.interest)} Zinsen</span></Link>)}
            {l.paidBefore > 0 && <div className="flex justify-between px-3 py-2 text-muted"><span>Bis zur Übernahme getilgt</span><span className="tabular-nums">{eur(l.paidBefore)}</span></div>}
            {l.paid.length === 0 && l.paidBefore === 0 && <p className="p-3 text-muted">Noch keine Rate.</p>}
          </div>
        </div>
      </div>
    </Drawer>
  )
}

function NewLoan({ ledger, onClose }: { ledger: Ledger; onClose: () => void }) {
  const { guarded } = useSession()
  const [f, setF] = useState({ lender: '', purpose: '', amount: '', rest: '', rate: '', instalment: '', from: TODAY_ISO, to: '', costCenterId: '' })
  const [file, setFile] = useState<PickedFile | null>(null)
  const text = (k: keyof typeof f, label: string, type = 'text') => <label className="block font-medium">{label}<input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${field} mt-1 w-full font-normal`} /></label>
  const amount = cents(f.amount) / 100, rest = f.rest.trim() ? cents(f.rest) / 100 : amount, rate = Number(f.rate.replace(',', '.')), instalment = cents(f.instalment) / 100
  const ok = !!f.lender.trim() && !!f.purpose.trim() && amount > 0 && rest > 0 && rest <= amount && rate >= 0 && f.rate.trim() !== '' && instalment > 0 && f.to > f.from && !!f.costCenterId
  const save = () => guarded('billing.bank.manage', () => { ledger.addLoan({ lender: f.lender.trim(), purpose: f.purpose.trim(), amount, rate, instalment, from: f.from, to: f.to, costCenterId: f.costCenterId, file: file?.name, paidBefore: Math.round((amount - rest) * 100) / 100, paid: [] }); onClose() })
  return (
    <Drawer open title="Kredit anlegen" onClose={onClose} footer={<Button variant="primary" size="lg" className="w-full" disabled={!ok} onClick={save}>Kredit anlegen</Button>}>
      <div className="space-y-3 text-sm">
        {text('lender', 'Geldgeber')}{text('purpose', 'Wofür')}
        <div className="grid grid-cols-2 gap-3">{text('amount', 'Betrag (€)')}{text('rest', 'Heute noch offen (€)')}{text('rate', 'Zinssatz (% im Jahr)')}{text('instalment', 'Rate im Monat (€)')}{text('from', 'Beginn', 'date')}{text('to', 'Ende', 'date')}</div>
        <label className="block font-medium">Zinsen auf Kostenstelle<select value={f.costCenterId} onChange={(e) => setF({ ...f, costCenterId: e.target.value })} className={`${field} mt-1 w-full font-normal`}><option value="">Kostenstelle wählen</option>{ledger.costCenters.filter((c) => !c.archived).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div><div className="mb-1 font-medium">Vertrag</div><FilePick file={file} onPick={setFile} /></div>
      </div>
    </Drawer>
  )
}
