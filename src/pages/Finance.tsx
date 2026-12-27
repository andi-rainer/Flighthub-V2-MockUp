import clsx from 'clsx'
import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AUSLAGE_ID } from '../data'
import { type Permission } from '../permissions'
import { useApp } from '../state'
import { PageHeader, Segmented } from '../ui'
import Accounts from './finance/Accounts'
import Assets from './finance/Assets'
import Config from './finance/Config'
import { useDunning } from './finance/dunning'
import Auslagen from './finance/Expenses'
import Invoices from './finance/Invoices'
import Journal, { type JournalPreset } from './finance/Journal'
import OpenItems, { useOpenItems } from './finance/OpenItems'
import OutInvoices from './finance/OutInvoices'
import Periods from './finance/Periods'
import Result from './finance/Result'
import { isTodo, isUnpaid, lineStatus } from './finance/status'

type Tab = 'bank' | 'auslagen' | 'rechnungen' | 'ausgang' | 'offene' | 'konten' | 'zeitraeume' | 'ergebnis' | 'vermoegen' | 'konfig'

export default function Finance() {
  // The tab lives in the address, so coming back from a member file lands on the same tab.
  const [params, setParams] = useSearchParams()
  const asked = (params.get('tab') ?? 'bank') as Tab
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true })
  /** The bookings tab, opened on an account or on the open items of a month. */
  const showBookings = (p: { konto?: string; monat?: string }) => setParams({ tab: 'bank', ...(p.konto ? { konto: p.konto } : {}), ...(p.monat ? { monat: p.monat, offen: '1' } : {}) })

  const { ledger, can } = useApp()
  // Opened from a figure or a list: the way back to the same view.
  const nav = useNavigate()
  const from = (useLocation().state as { from?: { label: string } } | null)?.from
  const open = ledger.lines.filter((l) => l.accountId !== AUSLAGE_ID && isTodo(lineStatus(l, ledger))).length
  const unpaid = ledger.receipts.filter((r) => isUnpaid(r, ledger)).length
  const items = useOpenItems(), dunning = useDunning()
  const reminders = items.filter((i) => dunning.nextOf(i) !== null).length
  const expenses = ledger.expenses.filter((x) => x.status === 'offen').length
  const all: { id: Tab; label: string; badge?: number; perm?: Permission }[] = [
    { id: 'bank', label: 'Buchungen', badge: open },
    { id: 'auslagen', label: 'Auslagen', badge: can('billing.bank.manage') ? expenses : 0 },
    { id: 'rechnungen', label: 'Rechnungen', badge: unpaid },
    { id: 'offene', label: 'Offene Posten', badge: can('billing.bank.manage') ? reminders : 0 },
    { id: 'konten', label: 'Betriebskonten', perm: 'billing.accounts.view' },
    { id: 'zeitraeume', label: 'Abschluss' },
    { id: 'ergebnis', label: 'Auswertung', perm: 'manifest.reports.view' },
    { id: 'vermoegen', label: 'Vermögen' },
    { id: 'konfig', label: 'Kostenstellen', perm: 'billing.cost_centers.view' },
  ]
  const tabs = all.filter((t) => can(t.perm))
  // A link to a view without the right for it leads to the bookings.
  const tab: Tab = asked === 'ausgang' || tabs.some((t) => t.id === asked) ? asked : 'bank'
  return (
    <>
      {from && <button onClick={() => nav(-1)} className="mb-2 inline-flex items-center gap-1.5 text-sm text-brand hover:underline"><ArrowLeft size={15} />Zurück zu {from.label}</button>}
      <PageHeader title="Finanzen" />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={clsx('flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium', (tab === 'ausgang' ? 'rechnungen' : tab) === t.id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink')}>
            {t.label}{!!t.badge && <span className="rounded-full bg-brand px-1.5 text-xs text-white">{t.badge}</span>}
          </button>
        ))}
      </div>
      {tab === 'bank' && <Journal key={`${params.get('konto')}|${params.get('monat')}|${params.get('offen')}|${params.get('beleg')}|${params.get('line')}`} ledger={ledger} preset={{ account: params.get('konto') ?? undefined, month: params.get('monat') ?? undefined, todo: params.get('offen') === '1', proof: (params.get('beleg') as JournalPreset['proof']) ?? undefined, line: params.get('line') ?? undefined }} />}
      {tab === 'auslagen' && <Auslagen key={params.get('line') ?? ''} ledger={ledger} line={params.get('line') ?? undefined} />}
      {(tab === 'rechnungen' || tab === 'ausgang') && <div className="mb-4"><Segmented<Tab> value={tab} onChange={setTab} options={[{ value: 'rechnungen', label: 'Eingang' }, { value: 'ausgang', label: 'Ausgang' }]} /></div>}
      {tab === 'rechnungen' && <Invoices key={params.get('beleg') ?? ''} ledger={ledger} />}
      {tab === 'ausgang' && <OutInvoices ledger={ledger} />}
      {tab === 'offene' && <OpenItems key={params.get('person') ?? ''} ledger={ledger} />}
      {tab === 'vermoegen' && <Assets ledger={ledger} />}
      {tab === 'zeitraeume' && <Periods ledger={ledger} onShow={(monat) => showBookings({ monat })} />}
      {tab === 'konten' && <Accounts ledger={ledger} />}
      {tab === 'ergebnis' && <Result onOpenLines={() => setParams({ tab: 'bank', offen: '1' })} />}
      {tab === 'konfig' && <Config ledger={ledger} />}
      {ledger.toast && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-sm font-medium text-white shadow-lg md:bottom-8">{ledger.toast}</div>
      )}
    </>
  )
}
