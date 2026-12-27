import { Copy, ExternalLink, Tablet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QrPicture } from '../../session/QrChallenge'
import { Button, Drawer } from '../../ui'
import { kioskCode, useKiosks } from './kiosk'

export const checkinLink = (dayId: string) => `${window.location.origin}${window.location.pathname}#/checkin/${dayId}`

/** Pairs a device (tablet at the entrance) with the tandem check-in of one day: scan or open the link, type the code. */
export default function KioskDrawer({ open, dayId, onClose }: { open: boolean; dayId: string; onClose: () => void }) {
  const nav = useNavigate()
  const kiosks = useKiosks(dayId)
  const [copied, setCopied] = useState(false)
  const link = checkinLink(dayId)
  return (
    <Drawer open={open} title="Gerät für den Tandem-Check-in" onClose={onClose}>
      <div className="flex flex-col items-center gap-4 text-center">
        <QrPicture seed={Number(dayId.replace(/\D/g, '').slice(-4))} />
        <div><div className="text-sm text-muted">Code</div><div className="font-mono text-3xl font-semibold tracking-widest">{kioskCode(dayId).replace(/(\d{3})/, '$1 ')}</div></div>
        <div className="break-all rounded-lg bg-slate-50 px-3 py-2 text-xs text-muted">{link}</div>
        <div className="flex gap-2">
          <Button onClick={() => { void navigator.clipboard?.writeText(link); setCopied(true) }}><Copy size={16} /> {copied ? 'Kopiert' : 'Link kopieren'}</Button>
          <Button variant="primary" onClick={() => { if (!kiosks.here) kiosks.pair('Dieses Gerät'); nav(`/checkin/${dayId}`) }}><ExternalLink size={16} /> Dieses Gerät verwenden</Button>
        </div>
      </div>
      {kiosks.devices.length > 0 && (
        <ul className="mt-6 divide-y divide-line rounded-xl border border-line">
          {kiosks.devices.map((k) => <li key={k.id} className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm"><Tablet size={16} className="text-muted" /><span className="flex-1">{k.name}</span><span className="text-muted">seit {k.at}</span><Button onClick={() => kiosks.remove(k.id)}>Trennen</Button></li>)}
        </ul>
      )}
    </Drawer>
  )
}
