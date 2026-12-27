import clsx from 'clsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { eur, members } from '../../data'
import MemberPicker from '../../MemberPicker'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Badge, Button, Drawer, useConfirm } from '../../ui'
import { dmy } from '../manifest/data'
import { useActor } from '../tickets/parts'
import { useDunning } from './dunning'
import { useOpenItems } from './OpenItems'
import { monthLabel } from './parts'
import { StatementSheet } from './Statement'

/**
 * The last step of a month: every Betriebskonto with a movement or a balance gets its Monatsabrechnung. Only once the month is released;
 * a sent one is never changed, corrections come with the next. What is overdue then goes into the Mahnlauf.
 */
export default function StatementRun({ month }: { month: string }) {
  const { ledger, can, hasAccount } = useApp()
  const { guarded } = useSession()
  const by = useActor()
  const cf = useConfirm()
  const [preview, setPreview] = useState<string | null>(null)
  const items = useOpenItems(), dunning = useDunning()
  const due = items.filter((i) => dunning.nextOf(i) !== null).length
  const mm = month.slice(5)
  const to = members.filter((m) => hasAccount(m.id) && ((ledger.balances[m.id] ?? 0) !== 0 || (ledger.history[m.id] ?? []).some((e) => e.date.slice(3, 5) === mm)))
  const minus = to.filter((m) => (ledger.balances[m.id] ?? 0) < 0)
  const s = ledger.statements[month]
  const sent = s?.state === 'versendet'
  const shown = members.find((m) => m.id === preview)
  // Months before the first one kept here were sent before: nothing to show.
  if (!ledger.released[month] || (!s && month < Object.keys(ledger.statements).sort()[0])) return null
  const send = () => cf.ask({ title: `Monatsabrechnungen ${monthLabel(month)} senden?`, lines: [`${to.length} Mitglieder bekommen ihre Abrechnung per Mail.`, `${minus.length} davon mit Zahlungsaufforderung, zusammen ${eur(-minus.reduce((n, m) => n + ledger.balances[m.id], 0))}.`], confirm: `An ${to.length} Mitglieder senden`, run: () => guarded('billing.statements.approve', () => ledger.setStatement(month, 'versendet', by)) })
  return (
    <section>
      <h3 className="mb-2 font-semibold">Monatsabrechnungen</h3>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line px-3 py-2.5">
        {sent ? <Badge tone="ok">versendet{s.at ? ` am ${dmy(s.at)}` : ''}{s.by ? ` von ${s.by}` : ''}</Badge> : <span>{to.length} Mitglieder, {minus.length} mit Zahlungsaufforderung</span>}
        <span className="ml-auto flex gap-2">
          <Button onClick={() => setPreview(to[0]?.id ?? null)}>Ansehen</Button>
          {!sent && can('billing.statements.approve') && <Button variant="primary" disabled={to.length === 0} onClick={send}>Senden</Button>}
          {sent && due > 0 && <Link to="/finanzen?tab=offene&mahnlauf=1" className="inline-flex items-center rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white">Mahnlauf ({due})</Link>}
        </span>
      </div>
      {shown && (
        <Drawer open title={`Monatsabrechnungen ${monthLabel(month)}`} onClose={() => setPreview(null)}>
          <div className="space-y-4">
            <MemberPicker value={shown.id} onChange={setPreview} allow={(m) => to.some((t) => t.id === m.id)} ariaLabel="Mitglied" info={(m) => <span className={clsx('tabular-nums', (ledger.balances[m.id] ?? 0) < 0 && 'text-bad')}>{eur(ledger.balances[m.id] ?? 0)}</span>} />
            <StatementSheet member={shown} month={mm} balance={ledger.balances[shown.id] ?? 0} history={ledger.history[shown.id] ?? []} />
          </div>
        </Drawer>
      )}
      {cf.dialog}
    </section>
  )
}
