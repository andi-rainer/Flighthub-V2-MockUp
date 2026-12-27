import { ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../state'
import { Badge, Button, Drawer } from '../../ui'
import { PRINT_PAGE } from '../../PrintFrame'
import { nameOf, type FormVersion } from '../members/data'
import PdfSheet from '../members/PdfSheet'
import { fullName, type Checkin, type TandemBooking } from './data'

/** Checksum of the document as the guest read it. Looks like the real thing (64 hex digits), the product uses SHA-256. */
export function checksum(text: string) {
  let out = ''
  for (let round = 0; out.length < 64; round++) {
    let h = 0x811c9dc5 ^ (round * 0x9e3779b1)
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) }
    out += (h >>> 0).toString(16).padStart(8, '0')
  }
  return out
}
/** What the checksum covers: the version, the language and every answer in the order of the form. */
export const contractText = (v: FormVersion, lang: string, answers: Record<string, string>) => JSON.stringify([v.v, lang, v.fields.map((f) => [f.id, f.label, f.text ?? '', answers[f.label] ?? ''])])
export const CONFIRMED = 'Ja'

/** Last page of a signed contract: how it came about. */
function Protocol({ b, c, version }: { b: TandemBooking; c: Checkin; version: FormVersion }) {
  const confirmed = version.fields.filter((f) => f.type === 'Zustimmung' && c.answers[f.label] === CONFIRMED)
  const rows: [string, string][] = [
    ['Dokument', c.pdf], ['Gast', fullName(b)], ['Formularversion', String(version.v)], ['Sprache', c.lang === 'en' ? 'Englisch' : 'Deutsch'],
    ['Unterschrieben', `${c.at} Uhr`], ['Gerät', c.device ?? '–'], ['Mitgliedschaft', c.membership ?? '–'], ['Gültig für', c.validFor ?? '–'], ['Gesendet an', c.mailedTo ?? '–'],
  ]
  return (
    <div {...PRINT_PAGE} className="mx-auto mt-4 flex w-full max-w-[560px] flex-col rounded-sm border border-line bg-white p-8 text-[11px] leading-relaxed text-slate-900 shadow-md">
      <h3 className="text-base font-semibold">Protokoll</h3>
      <dl className="mt-3 space-y-1">{rows.map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-32 shrink-0 text-slate-500">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}</dl>
      <h4 className="mt-4 font-semibold">Einzeln bestätigt ({confirmed.length})</h4>
      <ul className="mt-1 list-disc space-y-0.5 pl-4">{confirmed.map((f) => <li key={f.id}>{f.label}</li>)}</ul>
      <h4 className="mt-4 font-semibold">Prüfsumme des gelesenen Dokuments</h4>
      <div className="mt-1 break-all font-mono text-[10px]">{c.checksum ?? '–'}</div>
      <div className="mt-4 rounded border border-slate-300 px-3 py-2 text-[10px] text-slate-600">Elektronisch gesiegelt und mit Zeitstempel versehen, {c.at} Uhr</div>
    </div>
  )
}

/** The signed contract with its protocol page. */
export function ContractSheet({ booking, checkin: c }: { booking: TandemBooking; checkin: Checkin }) {
  const { forms } = useApp()
  const f = forms.find((x) => x.id === 'befoerderung'), v = f?.versions.find((x) => x.status === 'aktiv')
  if (!f || !v) return null
  return <><PdfSheet title={nameOf(f, c.lang)} version={v} answers={c.answers} signedAt={c.at} channel="Vor Ort" lang={c.lang} /><Protocol b={booking} c={c} version={v} /></>
}

/** The contract of a guest at the manifest, with the check that nothing was changed and earlier contracts that were replaced. */
export function ContractDrawer({ booking: b, onClose }: { booking: TandemBooking; onClose: () => void }) {
  const { forms } = useApp()
  const [checked, setChecked] = useState<null | boolean>(null)
  const all = [...(b.checkin ? [b.checkin] : []), ...[...(b.contracts ?? [])].reverse()]
  const [at, setAt] = useState(all[0]?.at)
  const c = all.find((x) => x.at === at) ?? all[0]
  const v = forms.find((x) => x.id === 'befoerderung')?.versions.find((x) => x.status === 'aktiv')
  if (!c || !v) return null
  return (
    <Drawer open title={`Beförderungsvertrag · ${fullName(b)}`} size="xl" onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        {all.length > 1 && (
          <select aria-label="Fassung" value={c.at} onChange={(e) => { setAt(e.target.value); setChecked(null) }} className="h-9 rounded-lg border border-line bg-surface px-2.5 text-sm">
            {all.map((x) => <option key={x.at} value={x.at}>{x.at}{x === b.checkin ? '' : ' · ersetzt'}</option>)}
          </select>
        )}
        {c !== b.checkin && <Badge>ersetzt</Badge>}
        <Button onClick={() => setChecked(!c.checksum || c.checksum === checksum(contractText(v, c.lang, c.answers)))}><ShieldCheck size={14} /> Unversehrtheit prüfen</Button>
        {checked !== null && <Badge tone={checked ? 'ok' : 'bad'}>{checked ? 'Unverändert seit der Unterschrift' : 'Prüfsumme stimmt nicht'}</Badge>}
      </div>
      <ContractSheet booking={b} checkin={c} />
    </Drawer>
  )
}
