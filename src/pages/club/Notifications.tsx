import clsx from 'clsx'
import { Paperclip, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { areaOn } from '../../modules'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Badge, Button, Card, Drawer, Field, Row, Section, Segmented, Switch, field, usePaging } from '../../ui'
import { TOPICS, filled, isSent, mails, placeholders, seedSent, type Lang, type Mail, type MailSetting } from './mails'

const stateTone = { zugestellt: 'ok', unterwegs: 'info', unzustellbar: 'bad' } as const

/** Every mail of the app, by topic: on or off, recipient, time and the texts in both languages. Mails of a module that is off are hidden. */
export default function Notifications() {
  const [params, setParams] = useSearchParams()
  const { modules, mailSettings, setMailSettings, fnName } = useApp()
  const { guarded } = useSession()
  const [view, setView] = useState<'mails' | 'protokoll'>('mails')
  const open = mails.find((m) => m.id === params.get('mail'))
  const show = (id?: string) => setParams(id ? { tab: 'benachrichtigungen', mail: id } : { tab: 'benachrichtigungen' }, { replace: true })
  const save = (id: string, p: MailSetting) => guarded('settings.edit.system', () => setMailSettings({ ...mailSettings, [id]: { ...mailSettings[id], ...p } }))
  const on = mails.filter((m) => areaOn(modules, m.area))
  const to = (m: Mail) => (m.toFn ? fnName(mailSettings[m.id]?.toFn ?? m.toFn) : m.to)
  return (
    <div className="max-w-3xl space-y-4">
      <Segmented value={view} onChange={setView} options={[{ value: 'mails', label: 'Mails' }, { value: 'protokoll', label: 'Gesendet' }]} />
      {view === 'mails' && TOPICS.map((t) => {
        const list = on.filter((m) => m.topic === t)
        return list.length > 0 && (
          <Section key={t} title={t}>
            {list.map((m) => (
              <Row key={m.id} onClick={() => show(m.id)} label={m.name}
                hint={<>{m.time ? `${mailSettings[m.id]?.time ?? m.time.value} ${m.time.unit} ${m.time.before}` : m.when} · an {to(m)}</>}>
                {m.must ? <Badge>Pflichtmail</Badge> : <Switch checked={isSent(m, mailSettings)} label={`${m.name} senden`} onChange={(v) => save(m.id, { on: v })} />}
              </Row>
            ))}
          </Section>
        )
      })}
      {view === 'protokoll' && <SentLog />}
      {open && <MailDrawer key={open.id} mail={open} setting={mailSettings[open.id] ?? {}} onSave={(p) => { save(open.id, p); show() }} onClose={() => show()} />}
    </div>
  )
}

function SentLog() {
  const [q, setQ] = useState('')
  const rows = seedSent.map((s) => ({ ...s, name: mails.find((m) => m.id === s.mailId)?.name ?? s.mailId })).filter((s) => `${s.to} ${s.name}`.toLowerCase().includes(q.toLowerCase()))
  const paging = usePaging(rows, q)
  return (
    <>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Empfänger oder Mail suchen" className={`${field} w-72`} />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-2.5 font-medium">Gesendet</th><th className="px-4 py-2.5 font-medium">Mail</th><th className="px-4 py-2.5 font-medium">Empfänger</th><th className="px-4 py-2.5 font-medium">Zustellung</th></tr></thead>
          <tbody className="divide-y divide-line">
            {paging.rows.map((s, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-muted">{s.at}</td>
                <td className="px-4 py-2.5">{s.name}</td>
                <td className="px-4 py-2.5">{s.link ? <Link to={s.link} className="text-brand hover:underline">{s.to}</Link> : s.to}</td>
                <td className="px-4 py-2.5"><Badge tone={stateTone[s.state]}>{s.state}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-5 text-center text-sm text-muted">Nichts gefunden.</p>}
        {paging.bar}
      </Card>
    </>
  )
}

function MailDrawer({ mail, setting, onSave, onClose }: { mail: Mail; setting: MailSetting; onSave: (p: MailSetting) => void; onClose: () => void }) {
  const { functions } = useApp()
  const [lang, setLang] = useState<Lang>('de')
  const [on, setOn] = useState(setting.on ?? mail.defaultOn)
  const [toFn, setToFn] = useState(setting.toFn ?? mail.toFn ?? '')
  const [time, setTime] = useState(String(setting.time ?? mail.time?.value ?? ''))
  const start = (l: Lang) => ({ subject: setting.text?.[l]?.subject ?? mail.subject[l], body: setting.text?.[l]?.body ?? mail.body[l] })
  const [text, setText] = useState({ de: start('de'), en: start('en') })
  const [tested, setTested] = useState(false)
  useEffect(() => setTested(false), [lang, text])
  const cur = text[lang]
  const patch = (p: Partial<typeof cur>) => setText({ ...text, [lang]: { ...cur, ...p } })
  const ok = [text.de, text.en].every((t) => t.subject.trim() && t.body.trim()) && (!mail.time || Number(time) > 0)
  return (
    <Drawer open size="xl" title={mail.name} onClose={onClose}
      footer={<div className="flex items-center justify-between gap-2"><Button onClick={() => setTested(true)}><Send size={14} /> {tested ? 'Testmail gesendet' : 'Testmail an mich'}</Button><div className="flex gap-2"><Button onClick={onClose}>Abbrechen</Button><Button variant="primary" disabled={!ok} onClick={() => onSave({ on: mail.must ? undefined : on, toFn: mail.toFn ? toFn : undefined, time: mail.time ? Number(time) : undefined, text })}>Speichern</Button></div></div>}>
      <div className="space-y-5">
        <div className="divide-y divide-line rounded-xl border border-line">
          <Row label="Senden">{mail.must ? <Badge>Pflichtmail</Badge> : <Switch checked={on} onChange={setOn} label="Senden" />}</Row>
          <Row label="Empfänger">{mail.toFn ? <select aria-label="Empfänger" value={toFn} onChange={(e) => setToFn(e.target.value)} className={field}>{functions.map((f) => <option key={f.code} value={f.code}>{f.name}</option>)}</select> : mail.to}</Row>
          <Row label="Zeitpunkt">{mail.time ? <><input aria-label="Zeitpunkt" inputMode="numeric" value={time} onChange={(e) => setTime(e.target.value.replace(/\D/g, ''))} className={`${field} w-20 text-right tabular-nums`} /> {mail.time.unit} {mail.time.before}</> : mail.when}</Row>
        </div>
        <div className="space-y-3">
          <Segmented<Lang> value={lang} onChange={setLang} options={[{ value: 'de', label: 'Deutsch' }, { value: 'en', label: 'English' }]} />
          <Field label="Betreff"><input aria-label="Betreff" value={cur.subject} onChange={(e) => patch({ subject: e.target.value })} className={`${field} w-full`} /></Field>
          <Field label="Text"><textarea aria-label="Text" rows={5} value={cur.body} onChange={(e) => patch({ body: e.target.value })} className="w-full rounded-lg border border-line p-3 text-sm outline-none focus:border-brand" /></Field>
          <div className="flex flex-wrap gap-1.5">{placeholders.map((p) => <button key={p} onClick={() => patch({ body: `${cur.body} ${p}` })} className="rounded-md bg-slate-100 px-2 py-1 text-xs hover:bg-slate-200">{p}</button>)}</div>
        </div>
        <div className={clsx('overflow-hidden rounded-xl border border-line', !mail.must && !on && 'opacity-50')}>
          <div className="border-b border-line bg-slate-50 px-4 py-2 text-xs"><span className="text-muted">Betreff:</span> <b>{filled(cur.subject)}</b></div>
          <p className="p-4 text-sm leading-relaxed">{filled(cur.body)}</p>
          {mail.attachment && <div className="flex items-center gap-2 border-t border-line px-4 py-2 text-xs text-muted"><Paperclip size={13} /> {mail.attachment}</div>}
        </div>
      </div>
    </Drawer>
  )
}
