import { useState } from 'react'
import { members } from '../../data'
import MemberPicker from '../../MemberPicker'
import { useApp } from '../../state'
import { Drawer, Stat } from '../../ui'

const hm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')} h`

/** The training record of one student: every training flight with instructor, time and landings. */
export default function TrainingDrawer({ onClose }: { onClose: () => void }) {
  const { entries, persona, can } = useApp()
  const students = [...new Set(entries.filter((e) => e.instructor).map((e) => e.pilot))]
  const all = can(['flight.log.create', 'flight.log.edit.any'])
  const me = members.find((m) => m.id === persona.memberId)?.name
  const [who, setWho] = useState(all ? students[0] : me)
  const list = entries.filter((e) => e.instructor && e.pilot === who)
  return (
    <Drawer open title="Ausbildungsnachweis" size="xl" onClose={onClose}>
      <div className="space-y-4">
        {all && <MemberPicker ariaLabel="Flugschüler" className="max-w-sm" value={members.find((m) => m.name === who)?.id} allow={(m) => students.includes(m.name)} onChange={(id) => setWho(members.find((m) => m.id === id)?.name)} />}
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Flüge" value={String(list.length)} />
          <Stat label="Flugzeit" value={hm(list.reduce((n, e) => n + e.minutes, 0))} />
          <Stat label="Landungen" value={String(list.reduce((n, e) => n + e.landings, 0))} />
        </div>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-muted"><tr><th className="px-3 py-2">Datum</th><th className="px-3 py-2">Flugzeug</th><th className="px-3 py-2">Strecke</th><th className="px-3 py-2">Fluglehrer</th><th className="px-3 py-2 text-right">Flugzeit</th><th className="px-3 py-2 text-right">Landungen</th></tr></thead>
            <tbody className="divide-y divide-line">{list.map((e) => <tr key={e.id}><td className="px-3 py-2">{e.date}</td><td className="px-3 py-2">{e.aircraft}</td><td className="px-3 py-2">{e.from} → {e.to}</td><td className="px-3 py-2">{e.instructor}</td><td className="px-3 py-2 text-right tabular-nums">{hm(e.minutes)}</td><td className="px-3 py-2 text-right tabular-nums">{e.landings}</td></tr>)}</tbody>
          </table>
          {list.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">Keine Schulungsflüge.</p>}
        </div>
      </div>
    </Drawer>
  )
}
