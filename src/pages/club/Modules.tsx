import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AREA_HIDES, AREA_NAME, PARENT, areaOn, lastOn, type Area } from '../../modules'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Button, Drawer, Row, Section, Switch } from '../../ui'
import type { AfpConfig } from '../afp/config'
import { dmy } from '../manifest/data'
import { isUsable } from '../tickets/data'
import { NumField } from './Security'

const guardPerm = 'settings.edit.system'
const AREA_TEXT: Partial<Record<Area, string>> = {
  skydive: 'Manifest, Betriebsart Sprungbetrieb',
  charter: 'Reservierungen durch Mitglieder, Betriebsarten Charter und Privat',
  applications: 'Öffentliche Antragsseite',
  vat: 'Steuersätze, Vorsteuer, Auswertung',
}
/** Every operation with its parts below it, in the order they are shown. */
const TREE: Area[] = ['skydive', 'sport', 'tandem', 'ticketSale', 'voucherSale', 'charter', 'training']
const DEPTH: Partial<Record<Area, string>> = { sport: 'pl-6', tandem: 'pl-6', ticketSale: 'pl-12', voucherSale: 'pl-12', training: 'pl-6' }

interface Open { text: string; to: string }

/** What is still open in a module: as long as there is something, it cannot be switched off. */
function useOpenIn() {
  const { days, reservations, flights, tickets, vouchers, bookings, apps } = useApp()
  const openDays = days.filter((d) => d.status === 'aktiv' || d.status === 'geplant')
  const day = (d: { id: string; date: string }): Open => ({ text: `Sprungtag ${dmy(d.date)}`, to: `/manifest/${d.id}` })
  const charge = (jump: boolean): Open[] => { const n = flights.filter((f) => f.state === 'offen' && (f.kind === 'Sprungbetrieb') === jump).length; return n ? [{ text: n === 1 ? '1 Flug nicht verrechnet' : `${n} Flüge nicht verrechnet`, to: '/bordbuch?nur=verrechnen' }] : [] }
  const openTickets = tickets.filter((t) => t.status === 'booked').length
  const openVouchers = vouchers.filter(isUsable).length
  const ticketRows: Open[] = openTickets ? [{ text: openTickets === 1 ? '1 Ticket nicht geflogen' : `${openTickets} Tickets nicht geflogen`, to: '/tickets?tab=tickets' }] : []
  const voucherRows: Open[] = openVouchers ? [{ text: openVouchers === 1 ? '1 Gutschein offen' : `${openVouchers} Gutscheine offen`, to: '/tickets?tab=gutscheine' }] : []
  const res = reservations.filter((r) => !r.standby && r.memberId)
  const links = apps.filter((a) => a.status === 'Link aktiv').length
  return (a: Area): Open[] => {
    if (a === 'skydive') return [...openDays.map(day), ...charge(true), ...ticketRows, ...voucherRows]
    if (a === 'sport') return openDays.filter((d) => d.status === 'aktiv').map(day)
    if (a === 'tandem') return [...openDays.filter((d) => bookings.some((b) => b.dayId === d.id && b.state === 'gebucht')).map(day), ...ticketRows, ...voucherRows]
    if (a === 'ticketSale') return ticketRows
    if (a === 'charter') return [...(res.length ? [{ text: res.length === 1 ? '1 künftige Reservierung' : `${res.length} künftige Reservierungen`, to: '/reservierungen' }] : []), ...charge(false)]
    if (a === 'applications') return links ? [{ text: links === 1 ? '1 Antrag wartet auf Unterschrift' : `${links} Anträge warten auf Unterschrift`, to: '/mitglieder?tab=antraege' }] : []
    return []
  }
}

/** What the club uses. Switching off hides and never deletes; it is refused while something is open. */
export default function Modules() {
  const { afpConfig, setAfpConfig, modules, setModules, docVersioning, setDocVersioning } = useApp()
  const { guarded } = useSession()
  const [off, setOff] = useState<Area | null>(null)
  const openIn = useOpenIn()
  const set = (p: Partial<AfpConfig>) => guarded(guardPerm, () => setAfpConfig({ ...afpConfig, ...p }))
  const toggle = (a: Area, on: boolean) => (on ? guarded(guardPerm, () => setModules({ ...modules, [a]: true })) : setOff(a))
  const row = (a: Area) => {
    const parent = PARENT[a]
    const last = lastOn(modules, a)
    return (
      <Row key={a} label={<span className={DEPTH[a]}>{AREA_NAME[a]}</span>} hint={AREA_TEXT[a]}>
        <span title={last ? 'Mindestens einer muss eingeschaltet bleiben' : undefined}>
          <Switch checked={areaOn(modules, a)} disabled={last || !areaOn(modules, parent)} label={AREA_NAME[a]} onChange={(v) => toggle(a, v)} />
        </span>
      </Row>
    )
  }
  const open = off ? openIn(off) : []

  return (
    <div className="max-w-3xl space-y-4">
      <Section title="Betrieb">{TREE.map(row)}</Section>
      <Section title="Flugvorbereitung (AFP)" action={<Switch checked={afpConfig.enabled} label="AFP aktiv" onChange={(v) => set({ enabled: v })} />}>
        {afpConfig.enabled && (
          <>
            <Row label="Unterschrift und PDF"><Switch checked={afpConfig.evidence} label="Unterschrift und PDF" onChange={(v) => set({ evidence: v })} /></Row>
            <Row label="PDF bei der Freigabe per Mail an den Piloten"><Switch checked={afpConfig.mailPdf && afpConfig.evidence} disabled={!afpConfig.evidence} label="PDF bei der Freigabe per Mail an den Piloten" onChange={(v) => set({ mailPdf: v })} /></Row>
            <Row label="Reserve"><NumField key={afpConfig.reserveMin} label="Reserve in Minuten" value={afpConfig.reserveMin} onSave={(n) => set({ reserveMin: n })} /><span className="w-14 text-muted">Minuten</span></Row>
          </>
        )}
      </Section>
      <Section title="Verwaltung">
        {row('applications')}
        {row('vat')}
        <Row label="SEPA-Lastschrift" hint="Mandate, Einzug"><span className="text-muted">ab einer späteren Version</span></Row>
        <Row label="Dokumentversionen" hint="Frühere Dateien der Flugzeugdokumente bleiben erhalten"><Switch checked={docVersioning} label="Dokumentversionen" onChange={(v) => guarded(guardPerm, () => setDocVersioning(v))} /></Row>
      </Section>

      {off && (
        <Drawer open title={`${AREA_NAME[off]} ausschalten`} onClose={() => setOff(null)}
          footer={<div className="flex justify-end gap-2"><Button onClick={() => setOff(null)}>Abbrechen</Button><Button variant="primary" disabled={open.length > 0} onClick={() => { guarded(guardPerm, () => setModules({ ...modules, [off]: false })); setOff(null) }}>Ausschalten</Button></div>}>
          <div className="space-y-5 text-sm">
            {open.length > 0 && (
              <div>
                <div className="mb-1 font-medium text-bad">Vorher abschließen</div>
                <ul className="divide-y divide-line rounded-xl border border-line">{open.map((o) => <li key={o.text}><Link to={o.to} className="block px-4 py-2.5 text-brand hover:bg-slate-50">{o.text}</Link></li>)}</ul>
              </div>
            )}
            <div>
              <div className="mb-1 font-medium">Das wird ausgeblendet</div>
              <ul className="list-disc space-y-0.5 pl-5">{AREA_HIDES[off].map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <p className="text-muted">Alle Daten bleiben erhalten.</p>
          </div>
        </Drawer>
      )}
    </div>
  )
}
