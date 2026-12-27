import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../state'
import { Badge, Button, Card, Row, Section, Switch } from '../../ui'
import { requirements } from './data'

export default function Settings() {
  const { modules, can } = useApp()
  const [req, setReq] = useState(requirements)
  return (
    <div className="grid max-w-4xl gap-5">
      <Section title="Was der Shop anbietet" action={can('settings.edit.system') && <Link to="/verein?tab=module" className="text-sm text-brand">Module</Link>}>
        <Row label="Gutscheine verkaufen"><Badge tone={modules.voucherSale ? 'ok' : 'neutral'}>{modules.voucherSale ? 'ein' : 'aus'}</Badge></Row>
        <Row label="Termine direkt buchen"><Badge tone={modules.ticketSale ? 'ok' : 'neutral'}>{modules.ticketSale ? 'ein' : 'aus'}</Badge></Row>
      </Section>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Pflichtangaben beim Bezahlen</h2>
        <div className="divide-y divide-line">
          {req.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1 basis-60 text-sm">{r.text}</div>
              <button onClick={() => setReq(req.map((x) => (x.id === r.id ? { ...x, required: !x.required } : x)))}><Badge tone={r.required ? 'warn' : 'neutral'}>{r.required ? 'Pflicht' : 'Optional'}</Badge></button>
              <Switch checked={r.active} onChange={(v) => setReq(req.map((x) => (x.id === r.id ? { ...x, active: v } : x)))} label={`${r.text} anzeigen`} />
            </div>
          ))}
        </div>
        <div className="mt-3"><Button>Pflichtangabe hinzufügen</Button></div>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-semibold">Zahlung und Weiterleitung</h2>
        <div className="flex items-center justify-between rounded-lg bg-ok-soft px-4 py-3 text-sm text-ok"><span>Stripe ist verbunden</span><Button>Neu verbinden</Button></div>
        <label className="block text-sm font-medium">Weiterleitung nach dem Kauf
          <input defaultValue="https://www.skydive-beispiel.at/danke" className="mt-1 h-11 w-full rounded-lg border border-line px-3 font-normal outline-none focus:border-brand" />
        </label>
        <Button variant="primary">Speichern</Button>
      </Card>
    </div>
  )
}
