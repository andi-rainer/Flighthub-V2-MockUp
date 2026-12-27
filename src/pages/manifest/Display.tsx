import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { members } from '../../data'
import { flightNo, useApp, type LoadStatus } from '../../state'
import { dayName, hm, minutes, shortName } from './data'

const STATE: Record<LoadStatus, string> = { geplant: 'Geplant', boarding: 'Boarding', in_air: 'In der Luft', gelandet: 'Gelandet' }

/**
 * Second screen at the drop zone: the next flights with a countdown, who is on them and where they stand. Nothing to operate. Guests are
 * shown like on the check-in screen, with the first name and an initial.
 */
export default function Display({ dayId }: { dayId: string }) {
  const { days, loads, bookings, club } = useApp()
  const nav = useNavigate()
  const day = days.find((d) => d.id === dayId)
  const mine = loads.filter((l) => l.dayId === dayId).sort((a, b) => a.time.localeCompare(b.time) || a.id - b.id)
  const next = mine.filter((l) => l.status !== 'gelandet')
  // The clock of the click dummy starts a little before the next flight when the real time is outside the operating hours.
  const [start] = useState(() => {
    const d = new Date(), real = d.getHours() * 60 + d.getMinutes()
    const inside = day && real >= minutes(day.from) && real <= minutes(day.to) && (!next[0] || real <= minutes(next[0].time))
    return { from: inside || !next[0] ? real : minutes(next[0].time) - 18, at: Date.now() }
  })
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])
  const now = start.from + (Date.now() - start.at) / 60000
  const left = (time: string) => { const m = Math.ceil(minutes(time) - now); return m > 0 ? `in ${m} min` : 'jetzt' }
  const names = (l: (typeof mine)[number]) => l.jumpers.filter((j) => !j.noShow).map((j) => {
    const b = bookings.find((x) => x.id === j.bookingId)
    return { id: j.id, name: b ? shortName(b) : j.name, tandem: !!b, master: b && members.find((m) => m.id === b.masterId)?.name.split(' ')[0] }
  })
  if (!day) return <div className="grid h-full place-items-center bg-slate-950 text-2xl text-white">Diesen Tag gibt es nicht</div>
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-slate-950 p-8 text-white">
      <header className="mb-8 flex items-end justify-between gap-6">
        <div><div className="text-xl text-slate-400">{club.name}</div><div className="text-4xl font-semibold">{dayName(day.date)} · {day.aircraft}</div></div>
        <div className="text-6xl font-semibold tabular-nums">{hm(Math.floor(now))}</div>
      </header>
      <div className="grid flex-1 content-start gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {next.slice(0, 6).map((l, i) => (
          <section key={l.id} className={clsx('rounded-2xl p-6', l.status === 'boarding' ? 'bg-amber-400 text-slate-950' : i === 0 ? 'bg-slate-800 ring-2 ring-sky-400' : 'bg-slate-900')}>
            <div className="flex items-baseline justify-between gap-4">
              <div className="text-3xl font-semibold">Flug {flightNo(loads, l)} <span className="font-normal opacity-70">{l.time}</span></div>
              <div className="text-3xl font-semibold tabular-nums">{l.status === 'geplant' ? left(l.time) : STATE[l.status]}</div>
            </div>
            <ul className="mt-4 space-y-1.5 text-2xl">
              {names(l).map((p) => <li key={p.id} className="flex items-baseline justify-between gap-3"><span className="truncate">{p.name}</span>{p.tandem && <span className="shrink-0 text-lg opacity-70">Tandem{p.master ? ` mit ${p.master}` : ''}</span>}</li>)}
              {l.jumpers.length === 0 && <li className="opacity-60">Noch leer</li>}
            </ul>
          </section>
        ))}
        {next.length === 0 && <div className="text-3xl text-slate-400">Kein weiterer Flug geplant</div>}
      </div>
      <button onClick={() => nav(`/manifest/${dayId}`)} className="mt-8 self-center text-xs text-slate-500 hover:text-white">Nur im Klickdummy: zurück zum Manifest</button>
    </div>
  )
}
