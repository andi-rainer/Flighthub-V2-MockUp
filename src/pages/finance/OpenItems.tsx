import clsx from 'clsx'
import { Download, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { eur } from '../../data'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { ActionPanel, Badge, Button, Card, Drawer, field, RowMenu, Segmented, Stat, Switch, usePaging } from '../../ui'
import { dmy } from '../manifest/data'
import { useActor } from '../tickets/parts'
import { addDays, OPEN_KIND, openItems, overdueDays, PAY_DAYS, sepaFile, useDunning, type Claim, type DunConfig, type OpenItem } from './dunning'
import type { Ledger } from './ledger'
import { useSuppliers } from './supplierStore'

const COLS = 'md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_7rem_6.5rem_minmax(0,1.2fr)_2.25rem]'
const ageOf = (i: OpenItem) => { const d = overdueDays(i.due); return !i.due ? 'noch nicht fällig' : d > 0 ? `${d} ${d === 1 ? 'Tag' : 'Tage'} überfällig` : d === 0 ? 'heute fällig' : `fällig in ${-d} Tagen` }

/** All open items, used here and by the dashboard. */
export function useOpenItems() {
  const { ledger, fees, tickets, vouchers } = useApp()
  const { byName } = useSuppliers()
  return openItems({ ledger, fees, tickets, vouchers, ibanOf: (s) => byName(s)?.iban })
}

/** One list for both directions: who owes the club, whom the club owes. From here the Mahnlauf and the transfer file start. */
export default function OpenItems({ ledger }: { ledger: Ledger }) {
  const { can } = useApp()
  const [params, setParams] = useSearchParams()
  const items = useOpenItems()
  const dun = useDunning()
  const dir = params.get('richtung') === 'out' ? 'out' : 'in'
  const [q, setQ] = useState(params.get('person') ?? '')
  const [late, setLate] = useState(false)
  const [open, setOpen] = useState<null | 'lauf' | 'sepa' | 'config'>(params.get('mahnlauf') ? 'lauf' : null)
  const [pausing, setPausing] = useState<OpenItem | null>(null)
  const [why, setWhy] = useState('')
  const mine = items.filter((i) => i.dir === dir)
  const sum = (l: OpenItem[]) => l.reduce((n, i) => n + i.amount, 0)
  const rows = mine.filter((i) => (!late || overdueDays(i.due) > 0) && `${i.who} ${i.what} ${i.ref ?? ''}`.toLowerCase().includes(q.trim().toLowerCase()))
  const paging = usePaging(rows, `${dir}|${q}|${late}`)
  const due = items.filter((i) => dun.nextOf(i) !== null)
  const payable = items.filter((i) => i.dir === 'out' && !dun.ordered[i.id] && !i.disputed)
  const may = can('billing.bank.manage')
  const state = (i: OpenItem) => {
    const last = dun.sent[i.id]?.[0]
    if (i.disputed) return <Badge tone="warn">Strittig</Badge>
    if (dun.paused[i.id]) return <span className="text-xs text-muted">Mahnung ausgesetzt: {dun.paused[i.id]}</span>
    if (dun.ordered[i.id]) return <span className="text-xs text-muted">in Überweisung seit {dmy(dun.ordered[i.id]).slice(0, 6)}</span>
    if (dun.decided[i.id]) return <span className="text-xs text-muted">Vorstand: {dun.decided[i.id]}</span>
    if (dun.isForBoard(i)) return <Badge tone="bad">Vorstand entscheidet</Badge>
    if (last) return <span className="text-xs text-muted">{dun.config.levels[last.level]?.name} am {dmy(last.at).slice(0, 6)}</span>
    return null
  }
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <Stat compact label="Forderungen" value={eur(sum(items.filter((i) => i.dir === 'in')))} hint={`${items.filter((i) => i.dir === 'in').length} Posten`} />
        <Stat compact label="davon überfällig" value={eur(sum(items.filter((i) => i.dir === 'in' && overdueDays(i.due) > 0)))} tone={items.some((i) => i.dir === 'in' && overdueDays(i.due) > 0) ? 'bad' : undefined} />
        <Stat compact label="Verbindlichkeiten" value={eur(sum(items.filter((i) => i.dir === 'out')))} hint={`${items.filter((i) => i.dir === 'out').length} Posten`} />
        <Stat compact label="davon überfällig" value={eur(sum(items.filter((i) => i.dir === 'out' && overdueDays(i.due) > 0)))} tone={items.some((i) => i.dir === 'out' && overdueDays(i.due) > 0) ? 'bad' : undefined} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented<'in' | 'out'> value={dir} onChange={(d) => setParams({ tab: 'offene', ...(d === 'out' ? { richtung: 'out' } : {}) }, { replace: true })} options={[{ value: 'in', label: 'Forderungen' }, { value: 'out', label: 'Verbindlichkeiten' }]} />
        <input aria-label="Posten suchen" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, Nummer oder Text suchen" className={`${field} w-64`} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} />nur überfällige</label>
        {may && <div className="ml-auto flex gap-2">
          {dir === 'in' && <Button onClick={() => setOpen('config')}><Settings2 size={16} /> Mahnwesen</Button>}
          {dir === 'in' && dun.config.on && <Button variant="primary" disabled={due.length === 0} onClick={() => setOpen('lauf')}>Mahnlauf ({due.length})</Button>}
          {dir === 'out' && <Button variant="primary" disabled={payable.length === 0} onClick={() => setOpen('sepa')}>Überweisungen ({payable.length})</Button>}
        </div>}
      </div>
      {pausing && (
        <ActionPanel title={`Mahnung aussetzen: ${pausing.who}`} confirm="Aussetzen" disabled={!why.trim()} onCancel={() => setPausing(null)} onConfirm={() => { dun.pause(pausing.id, why.trim()); setPausing(null); setWhy('') }}>
          <label className="block text-sm font-medium">Grund<input autoFocus value={why} onChange={(e) => setWhy(e.target.value)} className={`${field} mt-1 w-full font-normal`} /></label>
        </ActionPanel>
      )}
      <Card className="overflow-hidden">
        <div className={clsx('hidden gap-x-3 border-b border-line bg-slate-50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted md:grid', COLS)}>
          <span>{dir === 'in' ? 'Wer' : 'An'}</span><span>Posten</span><span>Fällig</span><span className="text-right">Offen</span><span>Stand</span><span />
        </div>
        <div className="divide-y divide-line text-sm">
          {paging.rows.map((i) => (
            <div key={i.id} className={clsx('grid items-center gap-x-3 px-4 py-2', COLS)}>
              <Link to={i.to} state={{ from: { label: 'Offene Posten', to: `/finanzen?tab=offene${dir === 'out' ? '&richtung=out' : ''}` } }} className="truncate font-medium hover:text-brand hover:underline">{i.who}</Link>
              <span className="min-w-0"><span className="block truncate">{i.what}</span><span className="text-xs text-muted">{OPEN_KIND[i.kind]}{i.ref && ` · ${i.ref}`}</span></span>
              <span><span className="block tabular-nums">{i.due ? dmy(i.due) : '–'}</span><span className={clsx('text-xs', overdueDays(i.due) > 0 ? 'text-bad' : 'text-muted')}>{ageOf(i)}</span></span>
              <span className="tabular-nums md:text-right"><span className="block font-medium">{eur(i.amount)}</span>{i.total - i.amount > 0.004 && <span className="text-xs text-muted">von {eur(i.total)}</span>}</span>
              <span>{state(i)}</span>
              {may && dir === 'in' && i.kind !== 'gast' ? (
                <RowMenu actions={[
                  dun.paused[i.id] ? { label: 'Wieder mahnen', onSelect: () => dun.pause(i.id, '') } : { label: 'Mahnung aussetzen', onSelect: () => setPausing(i) },
                  ...(dun.isForBoard(i) && can('billing.periods.release') ? ['Ratenzahlung', 'Inkasso', 'Verzicht'].map((w) => ({ label: `Vorstand: ${w}`, onSelect: () => dun.decide(i.id, w) })) : []),
                ]} />
              ) : <span />}
            </div>
          ))}
          {rows.length === 0 && <p className="p-6 text-center text-muted">{late ? 'Nichts überfällig.' : 'Nichts offen.'}</p>}
        </div>
        {paging.bar}
      </Card>
      {open === 'lauf' && <DunningRun items={due} ledger={ledger} onClose={() => setOpen(null)} />}
      {open === 'sepa' && <Transfers items={payable} onClose={() => setOpen(null)} />}
      {open === 'config' && <Config onClose={() => setOpen(null)} />}
    </div>
  )
}

/** The system proposes, the treasurer unticks what should wait and sends the rest. */
function DunningRun({ items, ledger, onClose }: { items: OpenItem[]; ledger: Ledger; onClose: () => void }) {
  const { guarded } = useSession()
  const by = useActor()
  const dun = useDunning()
  const [off, setOff] = useState<string[]>([])
  const [seen, setSeen] = useState(items[0]?.id)
  const picked = items.filter((i) => !off.includes(i.id))
  const shown = items.find((i) => i.id === seen)
  const level = (i: OpenItem) => dun.config.levels[dun.nextOf(i) ?? 0]
  const send = () => guarded('billing.bank.manage', () => {
    const list = picked.map((i) => ({ id: i.id, level: dun.nextOf(i) ?? 0 }))
    for (const i of picked) {
      const fee = level(i).fee
      if (fee > 0 && i.kind === 'konto') ledger.charge(i.id.replace('konto-', ''), fee, `Mahnspesen ${level(i).name}`, 'beitrag')
    }
    dun.send(list, by)
    ledger.notify(`${list.length} Schreiben gesendet`)
    onClose()
  })
  return (
    <Drawer open size="xl" title="Mahnlauf" onClose={onClose} footer={<Button variant="primary" size="lg" className="w-full" disabled={picked.length === 0} onClick={send}>{picked.length} Schreiben über {eur(picked.reduce((n, i) => n + i.amount, 0))} senden</Button>}>
      <div className="grid gap-4 text-sm md:grid-cols-2">
        <div className="divide-y divide-line self-start rounded-xl border border-line">
          {items.map((i) => (
            <div key={i.id} className={clsx('flex items-center gap-3 px-3 py-2', seen === i.id && 'bg-slate-50')}>
              <input type="checkbox" aria-label={`${i.who} mahnen`} checked={!off.includes(i.id)} onChange={() => setOff(off.includes(i.id) ? off.filter((x) => x !== i.id) : [...off, i.id])} />
              <button onClick={() => setSeen(i.id)} className="min-w-0 flex-1 text-left"><span className="block truncate font-medium">{i.who}</span><span className="text-xs text-muted">{level(i).name} · {i.what} · {ageOf(i)}</span></button>
              <span className="font-medium tabular-nums">{eur(i.amount)}</span>
            </div>
          ))}
          {items.length === 0 && <p className="p-4 text-muted">Nichts zu mahnen.</p>}
        </div>
        {shown && <div className="self-start rounded-xl border border-line p-4">
          <div className="text-xs text-muted">An {shown.who}</div>
          <div className="mb-2 font-semibold">{level(shown).name}</div>
          <p>{fill(level(shown).text, shown)}</p>
          {level(shown).fee > 0 && <p className="mt-2">Mahnspesen: {eur(level(shown).fee)}</p>}
        </div>}
      </div>
    </Drawer>
  )
}
const fill = (text: string, i: OpenItem) => text.replace('{Name}', i.who).replace('{Betrag}', eur(i.amount)).replace('{Frist}', dmy(addDays(TODAY_ISO, PAY_DAYS)))

/** What is due, collected into one file for the online banking. An item is paid only when its bank line is there. */
function Transfers({ items, onClose }: { items: OpenItem[]; onClose: () => void }) {
  const { club, ledger } = useApp()
  const { guarded } = useSession()
  const dun = useDunning()
  const soon = addDays(TODAY_ISO, 7)
  const [on, setOn] = useState<string[]>(() => items.filter((i) => i.iban && (!i.due || i.due <= soon)).map((i) => i.id))
  const picked = items.filter((i) => on.includes(i.id) && i.iban)
  const save = () => guarded('billing.bank.manage', () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([sepaFile(picked, club)], { type: 'application/xml' }))
    a.download = `Ueberweisungen-${TODAY_ISO}.xml`
    a.click()
    dun.order(picked.map((i) => i.id))
    ledger.notify(`SEPA-Datei mit ${picked.length} Überweisungen erstellt`)
    onClose()
  })
  return (
    <Drawer open title="Überweisungen" onClose={onClose} footer={<Button variant="primary" size="lg" className="w-full" disabled={picked.length === 0} onClick={save}><Download size={16} /> SEPA-Datei über {eur(picked.reduce((n, i) => n + i.amount, 0))}</Button>}>
      <div className="divide-y divide-line rounded-xl border border-line text-sm">
        {items.map((i) => (
          <label key={i.id} className={clsx('flex items-center gap-3 px-3 py-2', i.iban ? 'cursor-pointer' : 'opacity-60')}>
            <input type="checkbox" disabled={!i.iban} checked={on.includes(i.id)} onChange={() => setOn(on.includes(i.id) ? on.filter((x) => x !== i.id) : [...on, i.id])} />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{i.who}</span><span className="block truncate text-xs text-muted">{i.iban ?? 'IBAN fehlt beim Lieferanten'} · {i.what} · {ageOf(i)}</span></span>
            <span className="font-medium tabular-nums">{eur(i.amount)}</span>
          </label>
        ))}
      </div>
    </Drawer>
  )
}

const CLAIMS: { id: Claim; label: string }[] = [{ id: 'konto', label: 'Betriebskonten im Minus' }, { id: 'beitrag', label: 'Beiträge' }, { id: 'rechnung', label: 'Rechnungen' }]
function Config({ onClose }: { onClose: () => void }) {
  const { guarded } = useSession()
  const dun = useDunning()
  const [c, setC] = useState<DunConfig>(dun.config)
  const level = (k: number, p: Partial<DunConfig['levels'][number]>) => setC({ ...c, levels: c.levels.map((l, i) => (i === k ? { ...l, ...p } : l)) })
  const num = (v: string) => Math.max(0, Number(v.replace(',', '.')) || 0)
  return (
    <Drawer open size="xl" title="Mahnwesen" onClose={onClose} footer={<Button variant="primary" size="lg" className="w-full" disabled={c.levels.length === 0 || c.levels.some((l) => !l.name.trim() || !l.text.trim())} onClick={() => { guarded('billing.bank.manage', () => dun.setConfig(c)); onClose() }}>Speichern</Button>}>
      <div className="space-y-5 text-sm">
        <div className="flex items-center justify-between"><span className="font-medium">Mahnungen vorschlagen</span><Switch label="Mahnungen vorschlagen" checked={c.on} onChange={(on) => setC({ ...c, on })} /></div>
        {c.on && <>
          <div className="space-y-2"><div className="font-medium">Wofür</div>{CLAIMS.map((x) => <label key={x.id} className="flex items-center gap-2"><input type="checkbox" checked={c.claims[x.id]} onChange={(e) => setC({ ...c, claims: { ...c.claims, [x.id]: e.target.checked } })} />{x.label}</label>)}</div>
          <label className="flex items-center justify-between gap-3"><span className="font-medium">Erst ab einem offenen Betrag von (€)</span><input inputMode="decimal" defaultValue={c.min} onChange={(e) => setC({ ...c, min: num(e.target.value) })} className={`${field} w-24 text-right`} /></label>
          {c.levels.map((l, k) => (
            <div key={k} className="space-y-2 rounded-xl border border-line p-3">
              <div className="flex flex-wrap items-end gap-3">
                <label className="block min-w-40 flex-1 font-medium">Stufe {k + 1}<input value={l.name} onChange={(e) => level(k, { name: e.target.value })} className={`${field} mt-1 w-full font-normal`} /></label>
                <label className="block font-medium">{k === 0 ? 'Tage nach Fälligkeit' : 'Tage danach'}<input inputMode="numeric" defaultValue={l.days} onChange={(e) => level(k, { days: num(e.target.value) })} className={`${field} mt-1 block w-28 text-right font-normal`} /></label>
                <label className="block font-medium">Spesen (€)<input inputMode="decimal" defaultValue={l.fee} onChange={(e) => level(k, { fee: num(e.target.value) })} className={`${field} mt-1 block w-24 text-right font-normal`} /></label>
                {c.levels.length > 1 && k === c.levels.length - 1 && <Button onClick={() => setC({ ...c, levels: c.levels.slice(0, -1) })}>Entfernen</Button>}
              </div>
              <textarea aria-label={`Text Stufe ${k + 1}`} rows={2} value={l.text} onChange={(e) => level(k, { text: e.target.value })} className="w-full rounded-lg border border-line p-2.5 outline-none focus:border-brand" />
            </div>
          ))}
          {c.levels.length < 5 && <Button onClick={() => setC({ ...c, levels: [...c.levels, { name: `Stufe ${c.levels.length + 1}`, days: 14, fee: 0, text: 'Guten Tag {Name}, {Betrag} sind offen. Frist: {Frist}.' }] })}>Stufe hinzufügen</Button>}
        </>}
      </div>
    </Drawer>
  )
}
