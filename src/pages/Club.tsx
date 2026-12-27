import clsx from 'clsx'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../ui'
import ClubPanel from './settings/ClubPanel'
import FlightRules from './club/FlightRules'
import Kinds from './club/Kinds'
import Modules from './club/Modules'
import Country from './club/Country'
import Notifications from './club/Notifications'
import Security from './club/Security'

const tabs = [
  { id: 'daten', label: 'Vereinsdaten', el: <ClubPanel /> }, { id: 'land', label: 'Länderprofil', el: <Country /> }, { id: 'module', label: 'Module', el: <Modules /> },
  { id: 'betriebsarten', label: 'Betriebsarten', el: <Kinds /> }, { id: 'flugbetrieb', label: 'Flugbetrieb', el: <FlightRules /> }, { id: 'benachrichtigungen', label: 'Benachrichtigungen', el: <Notifications /> }, { id: 'sicherheit', label: 'Sicherheit', el: <Security /> },
] as const

/** Everything that concerns the whole club, not one person: club data, country, modules, operation kinds, mails and security. */
export default function Club() {
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.id === params.get('tab')) ?? tabs[0]
  return (
    <>
      <PageHeader title="Vereinseinstellungen" />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => <button key={t.id} onClick={() => setParams({ tab: t.id }, { replace: true })} className={clsx('shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium', tab.id === t.id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink')}>{t.label}</button>)}
      </div>
      {tab.el}
    </>
  )
}
