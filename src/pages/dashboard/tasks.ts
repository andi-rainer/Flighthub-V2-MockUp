import { aircraft, AUSLAGE_ID, eur, members } from '../../data'
import { TODAY_ISO, useApp } from '../../state'
import { dueList } from '../aircraft/data'
import { COUNT_INTERVAL_DAYS, daysBetween } from '../finance/cashDocs'
import { monthOf } from '../finance/ledger'
import { monthLabel } from '../finance/parts'
import { isTodo, lineStatus, proofOf } from '../finance/status'
import { MANIFEST_TODAY, TODAY_DAY, dmy, missingDuties } from '../manifest/data'
import { useDayCheck } from '../manifest/dayCheck'
import { dutyText } from '../members/memberDocs'
import { inviteState } from '../members/invite'
import { asksFor, fullName } from '../tickets/data'
import { feeIsOpen } from '../members/data'
import { useDunning } from '../finance/dunning'
import { useOpenItems } from '../finance/OpenItems'
import { taxReport } from '../finance/results'

/** One thing that is waiting. `count` is something that cannot be opened by a link but by a dialog on the dashboard. */
export interface Task { id: string; n: number; label: string; hint: string; to?: string; count?: string; urgent?: boolean }
const s = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`)

/** Everything that waits for this person, put together from the permissions they hold. Nothing open: not in the list. */
export function useTasks(): Task[] {
  const { ledger, flights, apps, fees, persona, can, aircraftData, aircraftRules, docsOf, dutiesOf, entries, modules, days, settings, invites, loads, country, vouchers } = useApp()
  const check = useDayCheck()
  const items = useOpenItems(), dunning = useDunning()
  const out: Task[] = []
  const add = (t: Task) => { if (t.n > 0) out.push(t) }
  const me = members.find((m) => m.id === persona.memberId)!

  // ---------- Everybody: own documents, own invoices ----------
  const gaps = dutiesOf(me.id).filter((d) => d.req.must && d.state !== 'ok')
  const other = docsOf(me.id).filter((d) => d.state !== 'ok' && !d.submitted && !gaps.some((g) => g.doc?.id === d.id))
  const own = [...gaps.filter((g) => !g.doc?.submitted).map(dutyText), ...other.map((d) => dutyText(d))]
  add({ id: 'docs', n: own.length, label: s(own.length, 'Eigenes Dokument erneuern', 'eigene Dokumente erneuern'), hint: own.slice(0, 2).join(', '), to: '/einstellungen?tab=dokumente', urgent: gaps.some((g) => g.rests) })
  const myFees = fees.filter((f) => f.person === me.name && feeIsOpen(f) && f.invoice)
  add({ id: 'myfee', n: myFees.length, label: 'Eigene Rechnung bezahlen', hint: myFees.map((f) => `${f.note}, ${eur(f.amount)}`).join(', '), to: '/mein-konto', urgent: myFees.some((f) => f.state === 'ueberfaellig') })
  const fuel = entries.filter((e) => e.pilot === me.name && e.fuel?.receipt.state === 'fehlt')
  add({ id: 'fuel', n: fuel.length, label: s(fuel.length, 'Tankbeleg nachreichen', 'Tankbelege nachreichen'), hint: 'von deinen Flügen', to: `/bordbuch?nur=beleg&flugzeug=${fuel[0]?.aircraft ?? ''}` })

  // ---------- Sprungbetrieb ----------
  if (modules.skydive) {
    if (can('manifest.close.confirm')) {
      const r = check.open(ledger.dayReports)
      add({ id: 'check', n: r.length, label: s(r.length, 'Sprungtag prüfen', 'Sprungtage prüfen'), hint: r.map((x) => `${dmy(x.date).slice(0, 6)}, abgeschlossen von ${x.by}`).join(' · '), to: `/manifest/${r[0]?.dayId}?pruefen=1`, urgent: true })
    }
    if (can('manifest.operation_days.edit')) {
      const today = days.find((d) => d.id === TODAY_DAY)
      add({ id: 'start', n: Number(today?.status === 'geplant'), label: 'Sprungtag starten', hint: 'heute geplant', to: MANIFEST_TODAY, urgent: true })
      const mine = loads.filter((l) => l.dayId === TODAY_DAY)
      add({ id: 'close', n: Number(today?.status === 'aktiv' && mine.length > 0 && mine.every((l) => l.status === 'gelandet')), label: 'Sprungtag abschließen', hint: 'Alle Flüge sind gelandet', to: MANIFEST_TODAY, urgent: true })
      const gapsOf = days.filter((d) => (d.status === 'geplant' || d.status === 'aktiv') && missingDuties(d, settings.roles).length > 0)
      add({ id: 'duty', n: gapsOf.length, label: s(gapsOf.length, 'Pflichtdienst fehlt an einem Tag', 'Tage ohne Pflichtdienst'), hint: gapsOf.map((d) => dmy(d.date).slice(0, 6)).join(', '), to: '/manifest?tab=dienstplan' })
    }
  }

  // ---------- Members ----------
  if (can('members.applications.decide')) { const n = apps.filter((a) => a.status === 'Unterzeichnet').length; add({ id: 'apps', n, label: s(n, 'Antrag entscheiden', 'Anträge entscheiden'), hint: 'unterschrieben', to: '/mitglieder?tab=antraege' }) }
  if (can('documents.approve')) {
    const sub = members.filter((m) => m.id !== me.id && docsOf(m.id).some((d) => d.submitted))
    add({ id: 'subs', n: sub.length, label: s(sub.length, 'Gemeldetes Dokument prüfen', 'gemeldete Dokumente prüfen'), hint: sub.map((m) => m.name).join(', '), to: `/mitglieder/${sub[0]?.id}?tab=dokumente` })
  }
  if (can('members.edit')) {
    const old = Object.entries(invites).filter(([, i]) => inviteState(i, TODAY_ISO) === 'abgelaufen')
    add({ id: 'invites', n: old.length, label: s(old.length, 'Einladung abgelaufen', 'Einladungen abgelaufen'), hint: old.map(([id]) => members.find((m) => m.id === id)?.name).join(', '), to: `/mitglieder/${old[0]?.[0]}` })
  }
  if (can('members.fees.manage')) { const n = fees.filter((f) => f.state === 'faellig').length; add({ id: 'fees', n, label: 'Beitragslauf freigeben', hint: `${n} Vorschreibungen bereit`, to: '/mitglieder?tab=beitraege' }) }

  // ---------- Vouchers ----------
  if (modules.tandem && can('vouchers.manage')) { const v = vouchers.filter(asksFor); add({ id: 'voucher', n: v.length, label: s(v.length, 'Gutschein-Anfrage entscheiden', 'Gutschein-Anfragen entscheiden'), hint: v.slice(0, 2).map((x) => `${x.code} ${fullName(x.buyer)}`).join(', '), to: `/tickets?tab=gutscheine${v.length === 1 ? `&open=${v[0].code}` : ''}` }) }

  // ---------- Aircraft ----------
  if (can('aircraft.edit')) {
    const due = aircraft.flatMap((a) => dueList(aircraftData[a.id], TODAY_ISO, aircraftRules).filter((d) => d.tone !== 'ok').map((d) => ({ ...d, a })))
    add({ id: 'due', n: due.length, label: s(due.length, 'Fälligkeit am Flugzeug', 'Fälligkeiten an Flugzeugen'), hint: due.slice(0, 2).map((d) => `${d.a.reg}: ${d.name}`).join(', '), to: due[0] ? `/flugzeuge/${due[0].a.id}?tab=${due[0].tab}` : undefined, urgent: due.some((d) => d.tone === 'bad') })
  }

  // ---------- Finance ----------
  if (can('billing.bank.manage')) {
    const st = ledger.lines.filter((l) => l.accountId !== AUSLAGE_ID).map((l) => lineStatus(l, ledger))
    const open = st.filter((x) => x === 'offen').length
    add({ id: 'bank', n: open, label: 'Buchungen zuordnen', hint: 'Vorschläge liegen bereit', to: '/finanzen?tab=bank&offen=1' })
    const ex = ledger.expenses.filter((x) => x.status === 'offen').length
    add({ id: 'expenses', n: ex, label: s(ex, 'Auslage prüfen', 'Auslagen prüfen'), hint: 'von Mitgliedern eingereicht', to: '/finanzen?tab=auslagen' })
    const miss = st.filter((x) => x === 'beleg' || x === 'abweichung').length + ledger.lines.filter((l) => proofOf(l, ledger) === 'ausnahme').length
    const dun = items.filter((i) => dunning.nextOf(i) !== null)
    add({ id: 'dun', n: dun.length, label: 'Mahnlauf', hint: `${s(dun.length, 'ein Posten', 'Posten')} überfällig, ${eur(dun.reduce((k, i) => k + i.amount, 0))}`, to: '/finanzen?tab=offene&mahnlauf=1' })
    const late = items.filter((i) => i.kind === 'lieferant' && !i.disputed && !dunning.ordered[i.id] && i.due && i.due <= TODAY_ISO)
    add({ id: 'bills', n: late.length, label: s(late.length, 'Fällige Rechnung überweisen', 'fällige Rechnungen überweisen'), hint: late.slice(0, 2).map((i) => i.who).join(', '), to: '/finanzen?tab=offene&richtung=out', urgent: true })
    add({ id: 'proof', n: miss, label: s(miss, 'Beleg fehlt', 'Belege fehlen'), hint: 'zu Buchungen ohne vollständigen Beleg', to: '/finanzen?tab=bank&offen=1' })
    const cashDue = ledger.accounts.filter((a) => a.kind === 'bar' && !a.archived).map((a) => ({ a, last: ledger.counts.find((c) => c.accountId === a.id) })).filter(({ last }) => !last || daysBetween(last.date, TODAY_ISO) >= COUNT_INTERVAL_DAYS)
    add({ id: 'count', n: cashDue.length, label: 'Kassa zählen', hint: cashDue[0]?.last ? `zuletzt am ${dmy(cashDue[0].last.date)}` : 'noch nie gezählt', count: cashDue[0]?.a.id })
  }
  if (can('billing.flights.charge')) { const n = flights.filter((f) => f.state === 'offen').length; add({ id: 'charge', n, label: s(n, 'Flug verrechnen', 'Flüge verrechnen'), hint: 'aus dem Bordbuch', to: '/bordbuch?nur=verrechnen' }) }
  if (can('billing.receipts.countersign')) { const n = ledger.lines.filter((l) => lineStatus(l, ledger) === 'unterschrift').length; add({ id: 'sign', n, label: s(n, 'Eigenbeleg gegenzeichnen', 'Eigenbelege gegenzeichnen'), hint: 'zweite Unterschrift', to: '/finanzen?tab=rechnungen&status=ausnahmen' }) }
  if (can('billing.statements.approve')) {
    const months = Object.entries(ledger.statements).filter(([m, x]) => x.state !== 'versendet' && ledger.released[m]).map(([m]) => m).sort()
    add({ id: 'statements', n: months.length, label: 'Monatsabrechnungen senden', hint: months.map(monthLabel).join(', '), to: `/finanzen?tab=zeitraeume&ansicht=monat&monat=${months[0]}` })
  }
  if (can('billing.periods.release')) {
    const board = items.filter((i) => dunning.isForBoard(i))
    add({ id: 'board', n: board.length, label: s(board.length, 'Offene Forderung entscheiden', 'offene Forderungen entscheiden'), hint: board.map((i) => `${i.who}, ${eur(i.amount)}`).join(' · '), to: '/finanzen?tab=offene' })
    const limits = taxReport(ledger, entries, country, TODAY_ISO.slice(0, 4)).limits.filter((l) => l.tone !== 'ok')
    add({ id: 'tax', n: limits.length, label: 'Steuerberatung einbeziehen', hint: limits.map((l) => `${l.name}: ${eur(l.now)} von ${eur(l.amount)}`).join(' · '), to: '/finanzen?tab=ergebnis', urgent: limits.some((l) => l.tone === 'bad') })
    const months = [...new Set(ledger.lines.map((l) => monthOf(l.date)))].filter((m) => m < monthOf(TODAY_ISO) && !ledger.released[m]).sort()
    const todo = months[0] ? ledger.lines.filter((l) => monthOf(l.date) === months[0] && isTodo(lineStatus(l, ledger))).length : 0
    add({ id: 'month', n: months.length, label: `${months[0] ? monthLabel(months[0]) : 'Monat'} abschließen`, hint: todo > 0 ? `${s(todo, '1 Buchung', 'Buchungen')} noch zu bearbeiten` : 'bereit zur Freigabe', to: `/finanzen?tab=zeitraeume&ansicht=monat&monat=${months[0]}` })
  }
  return out.sort((a, b) => Number(!!b.urgent) - Number(!!a.urgent))
}
