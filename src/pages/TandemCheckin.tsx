import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Lock, Tablet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { eur } from '../data'
import { TODAY_ISO, useApp } from '../state'
import { Banner, Button, Card } from '../ui'
import FormFields, { answersOf, missingFields } from './members/FormFields'
import { endDate, fmtDate, lab, nameOf, type Lang } from './members/data'
import { ui } from './members/i18n'
import PdfSheet from './members/PdfSheet'
import SignaturePad from './members/SignaturePad'
import { NOW_TXT } from './members/appHelpers'
import { checksum, ContractSheet, contractText } from './manifest/Contract'
import { dmy, fullName, shortName, windowLabel, type Checkin, type TandemBooking } from './manifest/data'
import { useGuestPay } from './manifest/GuestPayment'
import { kioskCode, useKiosks } from './manifest/kiosk'
import PublicShell, { Notice } from './PublicShell'
import { isExpired, openAmount, type Voucher } from './tickets/data'

/** Values the booking already knows. They are filled into the locked fields of the contract (source "Tandem-Buchung: ..."). */
const known = (b: TandemBooking): Record<string, string> => ({ Vorname: b.first, Nachname: b.last, Telefon: b.phone ?? '', 'E-Mail': b.email ?? '', 'Gewicht in kg': b.weight ? String(b.weight) : '' })

type Step = 'daten' | 'vertrag'

/**
 * Tandem check-in on a device that is paired with this day (tablet at the entrance): no login, no menu. The guest picks the booking,
 * completes the details, confirms each declaration, reads exactly the document that is signed and signs at its end. The signed PDF with its
 * protocol page is stored with the booking and mailed at once. The manifest can open the page for a guest (`?b=<booking>`).
 */
export default function TandemCheckin({ dayId }: { dayId: string }) {
  const { days, bookings, setBookings, setLoads, forms, branding, types, settings } = useApp()
  const kiosks = useKiosks(dayId)
  const guestPay = useGuestPay()
  const [params, setParams] = useSearchParams()
  const [lang, setLang] = useState<Lang>('de')
  const t = ui(lang)
  const day = days.find((d) => d.id === dayId)
  const form = forms.find((f) => f.id === 'befoerderung')
  const version = form?.versions.find((v) => v.status === 'aktiv')
  const design = version?.design ?? branding
  const picked = bookings.find((b) => b.id === params.get('b'))
  const [vals, setVals] = useState<Record<string, string>>({})
  const [step, setStep] = useState<Step>('daten')
  const [read, setRead] = useState(false)
  const [inked, setInked] = useState(false)
  const [done, setDone] = useState<TandemBooking | null>(null)

  const back = { label: 'Nur im Klickdummy: zurück zum Manifest', to: `/manifest/${dayId}` }
  const shell = (body: React.ReactNode, wide = false) => <PublicShell design={design} lang={lang} onLang={setLang} back={back} wide={wide}>{body}</PublicShell>
  if (!day || !form || !version) return shell(<Notice icon={<Lock size={28} />} title={t.invalid} text={t.invalidText} />)
  if (!kiosks.here) return shell(<Pair dayId={dayId} lang={lang} onPair={() => kiosks.pair(lang === 'en' ? 'Tablet' : 'Tablet am Eingang')} />)

  const expected = bookings.filter((b) => b.dayId === dayId && b.state === 'gebucht' && !b.checkin)
  const reset = () => { setParams({}); setVals({}); setInked(false); setRead(false); setStep('daten'); setDone(null) }

  if (done) {
    return shell(
      <>
        <Card className="space-y-3 p-6 text-center">
          <CheckCircle2 size={32} className="mx-auto text-ok" />
          <div className="text-lg font-semibold">{t.checkedIn}</div>
          <p className="text-sm text-muted">{t.checkedInText}{done.email ? ` ${t.mailCopy(done.email)}` : ''}</p>
          <Button variant="primary" size="lg" onClick={reset}>{t.nextGuest}</Button>
        </Card>
        <ContractSheet booking={done} checkin={done.checkin!} />
      </>,
    )
  }

  if (!picked || picked.dayId !== dayId || picked.checkin) {
    return shell(
      <Card className="space-y-4 p-5 md:p-6">
        <div><h1 className="text-xl font-semibold tracking-tight">{t.checkinTitle}</h1><p className="mt-1 text-sm text-muted">{t.whoAreYou} {t.pickName}</p></div>
        <div className="space-y-2">
          {expected.map((b) => {
            const w = day.windows.find((x) => x.id === b.windowId)
            return (
              <button key={b.id} onClick={() => setParams({ b: b.id })} className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 text-left transition hover:bg-slate-50 active:scale-[0.99]">
                <span className="flex-1"><span className="block text-lg font-medium">{shortName(b)}</span>{w && <span className="text-sm text-muted">{w.mode === 'tag' ? windowLabel(w) : t.windowAt(windowLabel(w))}</span>}</span>
                <ChevronRight className="text-muted" />
              </button>
            )
          })}
          {expected.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-muted">{t.noOneExpected}</p>}
        </div>
        <Banner>{t.notInList}. {t.notInListText}</Banner>
      </Card>,
    )
  }

  const values = { ...known(picked), ...vals }
  const missing = missingFields(version, values)
  const answers = answersOf(version, values)
  // What is still to be settled at the manifest: no ticket, an open payment, an expired voucher.
  const pay = guestPay.of(picked)
  const voucher = pay.what === 'Gutschein' ? pay.item as Voucher | undefined : undefined
  const due = pay.item && pay.state !== 'bezahlt' ? openAmount(pay.item) + (voucher?.topUpOpen ?? 0) : voucher?.topUpOpen ?? 0
  const notes = [
    pay.state === 'vor_ort' && !pay.item && t.noTicket,
    due > 0 && t.dueAt(eur(due)),
    voucher && isExpired(voucher, TODAY_ISO) && !voucher.released && t.voucherExpired,
    Number(values['Gewicht in kg']) > settings.guestMaxKg && t.tooHeavy,
  ].filter(Boolean) as string[]
  const hints = notes.length > 0 && <div className="space-y-1 rounded-xl bg-warn-soft px-4 py-3 text-sm text-amber-900">{notes.map((n) => <p key={n}>{n}</p>)}</div>

  const submit = () => {
    // The person who signs flies, and may differ from the one who booked or bought the voucher: the booking takes the signed details.
    const val = (k: string, fallback?: string) => (answers[k] && answers[k] !== '–' ? answers[k] : fallback)
    const kg = Number(answers['Gewicht in kg'])
    const who = { first: val('Vorname', picked.first)!, last: val('Nachname', picked.last)!, weight: kg > 0 ? kg : picked.weight, phone: val('Telefon', picked.phone), email: val('E-Mail', picked.email) }
    const type = types.find((x) => x.checkin)
    const [y, m, d] = day.date.split('-').map(Number)
    const checkin: Checkin = {
      at: NOW_TXT, lang, pdf: `Befoerderungsvertrag-${who.last}-${day.date}.pdf`, answers, checksum: checksum(contractText(version, lang, answers)), device: kiosks.here?.name, mailedTo: who.email, validFor: dmy(day.date),
      membership: type && `${type.name}${type.duration ? ` bis ${fmtDate(endDate(new Date(y, m - 1, d), type.duration))}` : ''}`,
    }
    setBookings((all) => all.map((b) => (b.id === picked.id ? { ...b, ...who, checkin } : b)))
    setLoads((ls) => ls.map((l) => (l.dayId === day.id ? { ...l, jumpers: l.jumpers.map((j) => (j.bookingId === picked.id ? { ...j, weight: who.weight } : j)) } : l)))
    setDone({ ...picked, ...who, checkin })
  }

  if (step === 'daten') return shell(
    <Card className="space-y-5 p-5 md:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{nameOf(form, lang)}</h1>
        <p className="mt-1 text-sm text-muted">{t.hi(picked.first)}. {t.dataIntro} <button className="text-brand" onClick={reset}>{t.changeGuest}</button></p>
      </div>
      {hints}
      <FormFields version={{ ...version, fields: version.fields.filter((f) => f.type !== 'Absatz' || f.highlight) }} values={values} onChange={(k, v) => setVals({ ...vals, [k]: v })} lang={lang} />
      <Button variant="primary" size="lg" className="w-full" disabled={missing.length > 0} onClick={() => setStep('vertrag')}>{t.toContract} <ArrowRight size={18} /></Button>
      {missing.length > 0 && <p className="text-xs text-muted">{t.open}: {missing.map((k) => { const f = version.fields.find((x) => x.label === k); return f ? lab(f, lang) : k }).join(', ')}</p>}
      <Banner>{t.privacy}</Banner>
    </Card>,
  )

  return shell(
    <Card className="space-y-4 p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">{t.readAndSign}</h1>
        <Button onClick={() => { setStep('daten'); setRead(false); setInked(false) }}><ArrowLeft size={16} /> {t.changeData}</Button>
      </div>
      {hints}
      <Reader onEnd={() => setRead(true)}>
        <PdfSheet title={nameOf(form, lang)} version={version} answers={answers} lang={lang} />
      </Reader>
      {read
        ? <div className="space-y-2"><div className="text-sm font-medium">{t.signature} · {fullName(picked)}</div><SignaturePad onInk={setInked} lang={lang} /></div>
        : <p className="rounded-xl bg-slate-50 px-4 py-3 text-center text-sm text-muted">{t.scrollToEnd}</p>}
      <Button variant="primary" size="lg" className="w-full" disabled={!read || !inked} onClick={submit}>{t.sign}</Button>
    </Card>, true,
  )
}

/** Shows the finished document and says when its end was reached. */
function Reader({ onEnd, children }: { onEnd: () => void; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), end = useRef<HTMLDivElement>(null)
  const call = useRef(onEnd)
  call.current = onEnd
  useEffect(() => {
    if (!box.current || !end.current) return
    const o = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && call.current(), { root: box.current })
    o.observe(end.current)
    return () => o.disconnect()
  }, [])
  return <div ref={box} tabIndex={0} aria-label="PDF" className="max-h-[60vh] overflow-y-auto rounded-xl border border-line bg-slate-100 p-3">{children}<div ref={end} className="h-px" /></div>
}

/** A device without pairing: the code stands on the screen of the manifest. */
function Pair({ dayId, lang, onPair }: { dayId: string; lang: Lang; onPair: () => void }) {
  const t = ui(lang)
  const [code, setCode] = useState('')
  const wrong = code.length === 6 && code !== kioskCode(dayId)
  return (
    <Card className="space-y-4 p-6 text-center">
      <Tablet size={28} className="mx-auto text-muted" />
      <div className="text-lg font-semibold">{t.pairTitle}</div>
      <p className="text-sm text-muted">{t.pairText}</p>
      <input autoFocus inputMode="numeric" aria-label={t.pairTitle} value={code} onChange={(e) => { const n = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(n); if (n === kioskCode(dayId)) onPair() }} placeholder="000000" className="h-14 w-48 rounded-xl border border-line bg-surface text-center font-mono text-2xl tracking-widest outline-none focus:border-brand" />
      {wrong && <p className="text-sm font-medium text-bad">{t.pairWrong}</p>}
      <p className="text-xs text-muted">Nur im Klickdummy: Der Code ist {kioskCode(dayId)}.</p>
    </Card>
  )
}
