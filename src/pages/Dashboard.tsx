import clsx from 'clsx'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { aircraft, eur, members } from '../data'
import { BASE, fmtAbs } from '../dates'
import { flightNo, TODAY_ISO, useApp } from '../state'
import { Badge, Button, Card, ConfirmDialog, PageHeader } from '../ui'
import { dueList } from './aircraft/data'
import { useTasks, type Task } from './dashboard/tasks'
import { CashCountDialog } from './finance/CashCount'
import { ExpenseSubmitDrawer } from './finance/ExpenseSubmit'
import { computeResults, minutesOf } from './finance/results'
import { isUnpaid, openOfReceipt } from './finance/status'
import { flightKey, flightPath } from './FlightPage'
import { TODAY_DAY, dayName, dmy, type ManifestDay } from './manifest/data'
import MinusNotice from './manifest/MinusNotice'
import { feeIsOpen } from './members/data'
import { useReserve } from './tickets/reserve'

/** Blocks visible at once: "Zu tun" and five more, at most three of them for what comes next. The rest is one click away. */
const VISIBLE = 5, NEXT = 3
const hours = (min: number) => (min / 60).toLocaleString('de-AT', { maximumFractionDigits: 1 })

/**
 * The start page: one set of blocks for everybody, each hangs on a permission, so a person with several functions sees them together.
 * First what is to do, then what comes next, then figures. Every entry leads to the place where it is handled.
 */
export default function Dashboard() {
  const { persona, modules, hasAccount } = useApp()
  const tasks = useTasks()
  const [counting, setCounting] = useState<string | null>(null)
  const [expense, setExpense] = useState(false)
  const [more, setMore] = useState(false)
  const name = members.find((m) => m.id === persona.memberId)!.name.split(' ')[0]
  const next = useNextBlocks()
  const figures = useFigures()
  const first = [...next.slice(0, NEXT), ...figures.slice(0, VISIBLE - Math.min(NEXT, next.length))]
  const rest = [...next, ...figures].filter((b) => !first.includes(b))
  return (
    <>
      <PageHeader title={`Hallo ${name}`} actions={<>
        {modules.charter && <Link to="/reservierungen"><Button>Flugzeug reservieren</Button></Link>}
        {hasAccount(persona.memberId) && <Button onClick={() => setExpense(true)}>Auslage einreichen</Button>}
      </>} />
      <MinusNotice memberId={persona.memberId} className="mb-5" />
      <TodoCard tasks={tasks} onCount={setCounting} />
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">{first.map((b) => <div key={b.id} className={clsx('min-w-0', b.wide && 'lg:col-span-2')}>{b.el}</div>)}</div>
      {rest.length > 0 && <div className="mt-5 text-center"><Button onClick={() => setMore(!more)}>{more ? 'Weniger anzeigen' : `${rest.length} weitere anzeigen`} <ChevronDown size={14} className={clsx(more && 'rotate-180')} /></Button></div>}
      {more && <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">{rest.map((b) => <div key={b.id} className={clsx('min-w-0', b.wide && 'lg:col-span-2')}>{b.el}</div>)}</div>}
      {counting && <CashCountDialog accountId={counting} onClose={() => setCounting(null)} />}
      {expense && <ExpenseSubmitDrawer onClose={() => setExpense(false)} />}
    </>
  )
}

function TodoCard({ tasks, onCount }: { tasks: Task[]; onCount: (accountId: string) => void }) {
  const [all, setAll] = useState(false)
  const shown = all ? tasks : tasks.slice(0, 6)
  if (tasks.length === 0) return null
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-line px-5 py-3 font-semibold">Zu tun</div>
      <div className="grid md:grid-cols-2">
        {shown.map((t) => {
          const body = (
            <>
              <span className={clsx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-semibold tabular-nums', t.urgent ? 'bg-bad-soft text-bad' : 'bg-brand-soft text-brand')}>{t.n}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{t.label}</span><span className="block truncate text-xs text-muted">{t.hint}</span></span>
              <ArrowRight size={15} className="shrink-0 text-muted" />
            </>
          )
          const cls = 'flex w-full items-center gap-3 border-b border-line px-5 py-2.5 text-left hover:bg-slate-50'
          return t.to ? <Link key={t.id} to={t.to} className={cls}>{body}</Link> : <button key={t.id} onClick={() => t.count && onCount(t.count)} className={cls}>{body}</button>
        })}
      </div>
      {tasks.length > 6 && <button onClick={() => setAll(!all)} className="w-full py-2.5 text-sm text-brand hover:bg-slate-50">{all ? 'Weniger anzeigen' : `Alle ${tasks.length} anzeigen`}</button>}
    </Card>
  )
}

interface Block { id: string; el: ReactNode; wide?: boolean }
function Box({ title, to, link, children }: { title: string; to?: string; link?: string; children: ReactNode }) {
  return <Card className="p-5"><div className="mb-2 flex items-center justify-between gap-3 font-semibold">{title}{to && <Link to={to} className="text-sm font-normal text-brand">{link ?? 'Details'}</Link>}</div>{children}</Card>
}
/** A line of a block; with `to` it leads somewhere. */
function Line({ left, right, sub, to, tone }: { left: ReactNode; right?: ReactNode; sub?: ReactNode; to?: string; tone?: 'bad' }) {
  const body = <><span className="min-w-0"><span className="block truncate">{left}</span>{sub && <span className="block truncate text-xs text-muted">{sub}</span>}</span><span className={clsx('shrink-0 tabular-nums', tone === 'bad' ? 'font-medium text-bad' : 'text-muted')}>{right}</span></>
  const cls = 'flex items-center justify-between gap-3 py-2 text-sm'
  return to ? <Link to={to} className={clsx(cls, 'hover:text-brand')}>{body}</Link> : <div className={cls}>{body}</div>
}

function useNextBlocks(): Block[] {
  const { can, persona, modules, loads, days, reservations, afps, afpConfig, aircraftData, ledger, fees, docsOf, apps, aircraftRules, checkedIn, bookings, settings, memberCan } = useApp()
  const nav = useNavigate()
  const me = persona.memberId
  const out: Block[] = []
  const today = days.find((d) => d.id === TODAY_DAY)

  const flight = modules.skydive ? loads.filter((l) => l.dayId === TODAY_DAY && l.pilotId === me && l.status !== 'gelandet').sort((a, b) => a.time.localeCompare(b.time))[0] : undefined
  if (flight) {
    const running = afps[flightKey({ kind: 'load', loadId: flight.id })]
    out.push({ id: 'flight', wide: true, el: (
      <Card className="flex flex-wrap items-center gap-4 border-brand/40 bg-brand-soft/50 p-5">
        <div className="min-w-0 flex-1 basis-56">
          <div className="text-sm font-medium text-brand">Dein nächster Flug</div>
          <div className="text-xl font-semibold">Flug {flightNo(loads, flight)} · {flight.time}</div>
          <div className="text-sm text-muted">{today?.aircraft} · {flight.jumpers.length === 0 ? 'noch niemand eingeteilt' : `${flight.jumpers.length} an Bord`}</div>
        </div>
        {afpConfig.enabled && <Button variant="primary" size="lg" onClick={() => nav(flightPath({ kind: 'load', loadId: flight.id }))}>{running ? 'AFP fortsetzen' : 'AFP starten'}</Button>}
      </Card>
    ) })
  }
  // One block for the Sprungtag: the figures for those who run it, the own check-in for sport jumpers while the day is running.
  const running = today?.status === 'aktiv' ? today : undefined
  const runs = can('manifest.operation_days.edit'), jumps = !!running && modules.sport && memberCan(me, 'manifest.jumps.sport')
  const day = running ?? (runs ? days.filter((d) => d.status === 'geplant').sort((a, b) => a.date.localeCompare(b.date))[0] : undefined)
  if (modules.skydive && day && (runs || jumps)) {
    const mine = loads.filter((l) => l.dayId === day.id)
    const guests = bookings.filter((b) => b.dayId === day.id && b.state === 'gebucht')
    out.push({ id: 'day', el: (
      <Box title={`Sprungtag ${dayName(day.date)}`} to={`/manifest/${day.id}`} link="Zum Manifest">
        <div className="divide-y divide-line">
          {runs && <Line left="Flüge" right={mine.length === 0 ? 'noch keine' : `${mine.filter((l) => l.status === 'gelandet').length} von ${mine.length} gelandet`} />}
          {runs && running && <Line left="Springer am Platz" right={checkedIn.length} />}
          {runs && modules.tandem && <Line left="Tandem-Gäste" right={`${guests.filter((b) => b.checkin).length} von ${guests.length} eingecheckt`} to={`/manifest/${day.id}?tab=tandem`} />}
          {jumps && <OwnCheckIn day={day} />}
        </div>
      </Box>
    ) })
  }
  if (can('aircraft.edit')) {
    const due = aircraft.flatMap((a) => dueList(aircraftData[a.id], TODAY_ISO, aircraftRules).map((d) => ({ ...d, a }))).sort((a, b) => a.days - b.days).slice(0, 4)
    out.push({ id: 'due', el: <Box title="Nächste Wartungen und Dokumente" to="/flugzeuge" link="Flugzeuge"><div className="divide-y divide-line">{due.map((d) => <Line key={d.a.id + d.id} to={`/flugzeuge/${d.a.id}?tab=${d.tab}`} left={<><b>{d.a.reg}</b> {d.name}</>} right={d.label} tone={d.tone === 'bad' ? 'bad' : undefined} />)}</div></Box> })
  }
  if (can('billing.bank.manage')) {
    const pay = ledger.receipts.filter((r) => isUnpaid(r, ledger)).map((r) => ({ id: r.id, text: r.supplier, amount: -openOfReceipt(r), due: r.due, to: '/finanzen?tab=rechnungen&status=ohne' }))
    const get = fees.filter((f) => feeIsOpen(f) && f.invoice).map((f) => ({ id: f.id, text: `${f.person}, ${f.note}`, amount: f.amount, due: f.due.split('.').reverse().join('-'), to: '/mitglieder?tab=beitraege' }))
    const list = [...pay, ...get].sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9')).slice(0, 5)
    if (list.length > 0) out.push({ id: 'money', el: <Box title="Fällige Rechnungen und Forderungen" to="/finanzen?tab=offene" link="Offene Posten"><div className="divide-y divide-line">{list.map((x) => <Line key={x.id} to={x.to} left={x.text} sub={x.due ? `fällig ${dmy(x.due)}` : undefined} right={eur(x.amount)} tone={x.due && x.due < TODAY_ISO ? 'bad' : undefined} />)}</div></Box> })
  }
  // Own reservations, own duties and the coming Sprungtage in one list.
  const now = 13
  const iso = (abs: number) => { const d = new Date(BASE.getTime() + abs * 3600000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
  const dates = [
    ...(modules.charter ? reservations.filter((r) => r.memberId === me && r.to > now).map((r) => ({ id: `r${r.id}`, at: r.from, left: `Reservierung ${r.aircraft}`, right: `${fmtAbs(r.from)} bis ${fmtAbs(r.to)}`, to: '/reservierungen', badge: r.standby })) : []),
    ...(modules.skydive ? days.filter((d) => d.status === 'geplant' || d.status === 'aktiv').map((d) => {
      const duties = settings.roles.filter((r) => (d.duties[r.id] ?? []).some((x) => x.memberId === me)).map((r) => r.name)
      const at = (Date.parse(d.date) - Date.parse(iso(0))) / 3600000 + 9
      return { id: d.id, at, left: duties.length > 0 ? `Dienst: ${duties.join(', ')}` : `Sprungtag ${d.aircraft}`, right: `${dayName(d.date).slice(0, 9)} ${d.from}`, to: `/manifest/${d.id}`, badge: false }
    }) : []),
  ].sort((a, b) => a.at - b.at).slice(0, 5)
  if (dates.length > 0) out.push({ id: 'dates', el: <Box title="Nächste Termine"><div className="divide-y divide-line">{dates.map((d) => <Line key={d.id} to={d.to} left={<>{d.left} {d.badge && <Badge tone="warn">Standby</Badge>}</>} right={d.right} />)}</div></Box> })
  if (can('members.edit')) {
    const leaving = apps.filter((a) => a.kind === 'Beendigung' && a.status === 'Genehmigt').map((a) => ({ id: a.id, left: a.person, right: `Austritt ${a.answers['Austritt zum'] ?? ''}`, to: a.memberId ? `/mitglieder/${a.memberId}` : '/mitglieder', bad: false }))
    const soon = members.flatMap((m) => docsOf(m.id).filter((d) => d.state !== 'ok').map((d) => ({ id: m.id + d.id, left: m.name, right: `${d.label} ${d.state === 'abgelaufen' ? 'seit' : 'bis'} ${dmy(d.expires)}`, to: `/mitglieder/${m.id}?tab=dokumente`, bad: d.state === 'abgelaufen' })))
    out.push({ id: 'members', el: <Box title="Austritte und ablaufende Dokumente" to="/mitglieder" link="Mitglieder"><div className="divide-y divide-line">{[...soon.sort((a, b) => Number(b.bad) - Number(a.bad)), ...leaving].slice(0, 5).map((x) => <Line key={x.id} to={x.to} left={x.left} right={x.right} tone={x.bad ? 'bad' : undefined} />)}</div></Box> })
  }
  return out
}

/**
 * The own presence as a line of the Sprungtag. Checking in puts the person on the waiting list of the Manifest, so it asks first, with the
 * weight in the same step. Out again only while not on a flight of the day: after that the Manifest settles and checks out.
 */
function OwnCheckIn({ day }: { day: ManifestDay }) {
  const { persona, checkedIn, toggleCheckIn, weights, setWeight, loads } = useApp()
  const [ask, setAsk] = useState<null | 'in' | 'out'>(null)
  const [kg, setKg] = useState('')
  const id = persona.memberId
  const here = checkedIn.includes(id)
  const mine = loads.filter((l) => l.dayId === day.id && l.jumpers.some((j) => j.id === `s-${id}`))
  const next = mine.filter((l) => l.status !== 'gelandet').sort((a, b) => a.time.localeCompare(b.time))[0]
  const state = !here ? 'nicht eingecheckt' : `eingecheckt mit ${weights[id]} kg, ${next ? `auf Flug ${flightNo(loads, next)}` : 'wartend'}`
  const close = () => setAsk(null)
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-sm">
      <span className="min-w-0"><span className="block">Du</span><span className="block text-xs text-muted">{state}{here && mine.length > 0 && ' · Auschecken am Manifest'}</span></span>
      {!here && <Button onClick={() => { setKg(weights[id] ? String(weights[id]) : ''); setAsk('in') }}>Einchecken</Button>}
      {here && mine.length === 0 && <Button onClick={() => setAsk('out')}>Auschecken</Button>}
      <ConfirmDialog open={ask === 'in'} title={`Für ${dayName(day.date)} einchecken?`} confirm="Einchecken" disabled={!(Number(kg) > 0)} onCancel={close}
        onConfirm={() => { setWeight(id, Number(kg)); toggleCheckIn(id, true); close() }}
        lines={['Du stehst dann als wartend am Manifest und kannst auf Flüge eingeteilt werden.',
          <label key="kg" className="block pt-2 font-medium">Gewicht mit Ausrüstung (kg)<input inputMode="numeric" value={kg} onChange={(e) => setKg(e.target.value.replace(/\D/g, '').slice(0, 3))} className="mt-1 block h-11 w-28 rounded-lg border border-line px-3 font-normal outline-none focus:border-brand" /></label>]} />
      <ConfirmDialog open={ask === 'out'} title="Auschecken?" lines={['Du stehst dann nicht mehr am Manifest.']} confirm="Auschecken" onCancel={close} onConfirm={() => { toggleCheckIn(id, false); close() }} />
    </div>
  )
}

/** One figure, or a few that belong together. */
function Figures({ rows }: { rows: { label: string; value: string; hint?: string; bad?: boolean; to?: string }[] }) {
  return (
    <div className={clsx('grid gap-4', rows.length > 1 && 'grid-cols-2')}>
      {rows.map((r) => {
        const body = <><div className="text-xs text-muted">{r.label}</div><div className={clsx('text-xl font-semibold tabular-nums', r.bad && 'text-bad')}>{r.value}</div>{r.hint && <div className="text-xs text-muted">{r.hint}</div>}</>
        return r.to ? <Link key={r.label} to={r.to} className="min-w-0 hover:opacity-80">{body}</Link> : <div key={r.label} className="min-w-0">{body}</div>
      })}
    </div>
  )
}

function useFigures(): Block[] {
  const { can, persona, ledger, entries, hasAccount, apps } = useApp()
  const r = useReserve()
  const me = members.find((m) => m.id === persona.memberId)!
  const out: Block[] = []
  const year = TODAY_ISO.slice(0, 4), prev = String(Number(year) - 1)
  if (can('billing.view.all')) {
    const accounts = ledger.accounts.filter((a) => !a.archived)
    out.push({ id: 'free', el: (
      <Box title="Geld" to="/finanzen?tab=vermoegen">
        <Figures rows={[
          { label: 'Frei verfügbar', value: eur(r.free), bad: r.free < 0, hint: 'nach Guthaben und offenen Sprüngen' },
          ...accounts.map((a) => ({ label: a.name, value: eur(ledger.balanceOf(a.id)), bad: ledger.balanceOf(a.id) < 0 })),
        ]} />
      </Box>
    ) })
    const now = computeResults(ledger, entries, year), before = computeResults(ledger, entries, prev)
    out.push({ id: 'result', el: <Box title={`Ergebnis ${year}`} to="/finanzen?tab=ergebnis"><Figures rows={[{ label: year, value: eur(now.result), bad: now.result < 0, hint: 'bis heute' }, { label: prev, value: eur(before.result), bad: before.result < 0, hint: 'ganzes Jahr' }]} /></Box> })
  }
  if (can('aircraft.edit')) {
    const max = Math.max(1, ...aircraft.map((a) => minutesOf(entries, a.reg, year)))
    out.push({ id: 'use', el: (
      <Box title={`Flugstunden ${year} je Flugzeug`} to="/finanzen?tab=ergebnis" link={can('billing.view.all') ? 'Auswertung' : ' '}>
        <div className="space-y-2">{aircraft.map((a) => { const min = minutesOf(entries, a.reg, year); return <div key={a.id} className="grid grid-cols-[80px_1fr_56px] items-center gap-3 text-sm"><span>{a.reg}</span><div className="h-2.5 rounded-full bg-slate-100"><div className="h-2.5 rounded-full bg-brand" style={{ width: `${(min / max) * 100}%` }} /></div><span className="text-right tabular-nums">{hours(min)} h</span></div> })}</div>
      </Box>
    ) })
  }
  if (can('members.edit')) {
    const joined = apps.filter((a) => a.kind === 'Neu' && a.date.endsWith(year)).length, left = apps.filter((a) => a.kind === 'Beendigung' && a.date.endsWith(year)).length
    out.push({ id: 'count', el: <Box title="Mitglieder" to="/mitglieder"><Figures rows={[{ label: 'Aktiv', value: String(members.filter((m) => m.membership === 'aktiv').length) }, { label: `Zugänge / Abgänge ${year}`, value: `${joined} / ${left}` }]} /></Box> })
  }
  if (hasAccount(me.id)) {
    const b = ledger.balances[me.id] ?? 0
    out.push({ id: 'account', el: <Box title="Mein Betriebskonto" to="/mein-konto" link="Bewegungen"><Figures rows={[{ label: b < 0 ? 'Im Minus' : 'Guthaben', value: eur(b), bad: b < 0 }]} /></Box> })
  }
  if (can('afp.create')) {
    const mine = entries.filter((e) => e.pilot === me.name)
    const sum = (f: (d: string) => boolean) => mine.filter((e) => f(e.date)).reduce((n, e) => n + e.minutes, 0)
    const last = mine[0]
    out.push({ id: 'hours', el: <Box title="Meine Flugstunden" to="/bordbuch" link="Bordbuch"><Figures rows={[{ label: 'Dieser Monat', value: `${hours(sum((d) => d.endsWith(dmy(TODAY_ISO).slice(3))))} h` }, { label: year, value: `${hours(sum((d) => d.endsWith(year)))} h`, hint: last ? `zuletzt ${last.date.slice(0, 6)}` : undefined }]} /></Box> })
  }
  // Whoever has no club figures starts with the own ones.
  return can('billing.view.all') || can('manifest.operation_days.edit') ? out : [...out].reverse()
}
