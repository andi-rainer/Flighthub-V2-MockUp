import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { eur, members } from '../../data'
import MemberPicker from '../../MemberPicker'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Badge, Button, Card, Drawer, usePaging } from '../../ui'
import { dmy } from '../manifest/data'
import { nextCode, termsOn } from './data'
import { Field, field } from './parts'

const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? ''

/** Sprungkarten of the sport jumpers: jumps paid in advance. They are used up by themselves when a day is settled. */
export default function CardTab() {
  const { jumpCards, can } = useApp()
  const [selling, setSelling] = useState(false)
  const list = [...jumpCards].sort((a, b) => Number(a.used >= a.jumps) - Number(b.used >= b.jumps) || b.bought.localeCompare(a.bought))
  const paging = usePaging(list, '')
  return (
    <div className="max-w-4xl space-y-4">
      {can('vouchers.create') && <div className="flex justify-end"><Button variant="primary" onClick={() => setSelling(true)}><Plus size={14} /> Sprungkarte verkaufen</Button></div>}
      <Card className="divide-y divide-line">
        {paging.rows.map((c) => (
          <div key={c.code} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
            <span className="w-24 font-mono font-medium">{c.code}</span>
            <span className="min-w-0 flex-1 basis-40">{can('members.view.all') ? <Link to={`/mitglieder/${c.memberId}`} className="hover:text-brand">{nameOf(c.memberId)}</Link> : nameOf(c.memberId)}</span>
            <span className="text-muted">gekauft {dmy(c.bought)} · {eur(c.price)}</span>
            <span className="w-40 text-right">{c.used >= c.jumps ? <Badge>aufgebraucht</Badge> : <b className="font-semibold tabular-nums">noch {c.jumps - c.used} von {c.jumps}</b>}</span>
          </div>
        ))}
        {list.length === 0 && <p className="px-5 py-8 text-center text-sm text-muted">Noch keine Sprungkarte verkauft.</p>}
        {paging.bar}
      </Card>
      {selling && <SellCard onClose={() => setSelling(false)} />}
    </div>
  )
}

function SellCard({ onClose }: { onClose: () => void }) {
  const { catalog, jumpCards, setJumpCards, ledger } = useApp()
  const { guarded } = useSession()
  const types = catalog.filter((c) => c.kind === 'card' && c.active)
  const [typeId, setTypeId] = useState(types[0]?.id ?? '')
  const [who, setWho] = useState('')
  const type = types.find((t) => t.id === typeId)
  const price = type ? termsOn(type, TODAY_ISO).price : 0
  const before = ledger.balances[who] ?? 0
  const sell = () => guarded('vouchers.create', () => {
    if (!type) return
    const code = nextCode(type.prefix, jumpCards.map((c) => c.code))
    setJumpCards((all) => [{ code, typeId, memberId: who, bought: TODAY_ISO, price, jumps: type.jumps ?? 10, used: 0 }, ...all])
    ledger.charge(who, price, `${type.name} ${code}`, 'sprungkarte')
    ledger.notify(`${code} an ${nameOf(who)} verkauft, ${eur(price)} vom Betriebskonto`)
    onClose()
  })
  return (
    <Drawer open title="Sprungkarte verkaufen" onClose={onClose} footer={<div className="flex justify-end gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!type || !who} onClick={sell}>Verkaufen · {eur(price)} vom Betriebskonto</Button></div>}>
      <div className="space-y-4 text-sm">
        <Field label="Mitglied"><MemberPicker value={who} onChange={setWho} can="manifest.jumps.sport" /></Field>
        <Field label="Karte"><select aria-label="Karte" value={typeId} onChange={(e) => setTypeId(e.target.value)} className={`${field} w-full`}>{types.map((t) => <option key={t.id} value={t.id}>{t.name} · {eur(termsOn(t, TODAY_ISO).price)}</option>)}</select></Field>
        {who && <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="text-muted">Betriebskonto</span><span className="tabular-nums">{eur(before)} → <b className={before - price < 0 ? 'font-semibold text-bad' : 'font-semibold'}>{eur(before - price)}</b></span></div>}
      </div>
    </Drawer>
  )
}
