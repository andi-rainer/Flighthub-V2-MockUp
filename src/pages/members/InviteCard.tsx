import { Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'
import { useSession } from '../../session/session'
import { TODAY_ISO, useApp } from '../../state'
import { Badge, Button, Card } from '../../ui'
import { dmy } from '../manifest/data'
import { useActor } from '../tickets/parts'
import { INVITE_TONE, inviteLink, inviteState, newInvite } from './invite'

/** The access of a new member: where the invitation stands, send it again, copy the link or take it back. Nothing is shown once the person is active. */
export default function InviteCard({ memberId, name, email }: { memberId: string; name: string; email: string }) {
  const { invites, setInvite, can } = useApp()
  const { guarded } = useSession()
  const actor = useActor()
  const [copied, setCopied] = useState(false)
  const i = invites[memberId]
  if (!i) return null
  const state = inviteState(i, TODAY_ISO)
  const send = (via: 'mail' | 'link') => guarded('members.edit', () => {
    const next = state === 'eingeladen' && via === 'link' ? i : newInvite(via, actor, TODAY_ISO)
    setInvite(memberId, next)
    if (via === 'link') { navigator.clipboard?.writeText(inviteLink(memberId, next)).catch(() => {}); setCopied(true) }
  })
  return (
    <Card className="mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0 text-sm">
        <div className="flex items-center gap-2 font-medium">Zugang <Badge tone={INVITE_TONE[state]}>{state}</Badge></div>
        <div className="text-muted">{i.via === 'mail' ? `Einladung am ${dmy(i.sentAt)} an ${email}` : `Link am ${dmy(i.sentAt)} kopiert`} von {i.by}{state === 'eingeladen' && `, gültig bis ${dmy(i.expires)}`}{state === 'abgelaufen' && `, abgelaufen am ${dmy(i.expires)}`}</div>
      </div>
      {can('members.edit') && (
        <div className="flex flex-wrap gap-2">
          {state === 'eingeladen' && <Button onClick={() => guarded('members.edit', () => setInvite(memberId, { ...i, revoked: true }))}>Widerrufen</Button>}
          <Button onClick={() => send('link')}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Link kopiert' : 'Link kopieren'}</Button>
          <Button variant={state === 'eingeladen' ? 'secondary' : 'primary'} onClick={() => send('mail')}><Mail size={14} /> {state === 'eingeladen' ? 'Erneut senden' : 'Neu einladen'}</Button>
        </div>
      )}
      <span className="sr-only">{name}</span>
    </Card>
  )
}
