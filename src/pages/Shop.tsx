import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../ui'
import clsx from 'clsx'
import Journey from './store/Journey'
import Products from './store/Products'
import Settings from './store/Settings'
import Texts from './store/Texts'

type Tab = 'weg' | 'texte' | 'produkte' | 'einstellungen'
const tabs: { id: Tab; label: string }[] = [
  { id: 'weg', label: 'Kundenweg' },
  { id: 'texte', label: 'Texte im Shop' },
  { id: 'produkte', label: 'Produkte und Vorlagen' },
  { id: 'einstellungen', label: 'Einstellungen' },
]

export default function Shop() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = tabs.find((t) => t.id === params.get('tab'))?.id ?? 'weg'
  const setTab = (t: Tab) => setParams({ tab: t }, { replace: true })
  const [page, setPage] = useState('home')

  return (
    <>
      <PageHeader title="Shop" />
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={clsx('shrink-0 border-b-2 px-4 py-2.5 text-sm font-medium', tab === t.id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink')}>{t.label}</button>
        ))}
      </div>

      {tab === 'weg' && (
        <Journey nav={{
          text: (p) => { setPage(p); setTab('texte') },
          mail: (id) => nav(`/verein?tab=benachrichtigungen&mail=${id}`),
          tab: (t) => setTab(t),
        }} />
      )}
      {tab === 'texte' && <Texts key={page} pageId={page} onPage={setPage} />}
      {tab === 'produkte' && <Products onText={(p) => { setPage(p); setTab('texte') }} />}
      {tab === 'einstellungen' && <Settings />}
    </>
  )
}
