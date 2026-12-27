import { COUNTRY_PROFILES, mapTaxArea, type CountryId, type CountryProfile } from '../../clubConfig'
import { eur } from '../../data'
import { useSession } from '../../session/session'
import { useApp } from '../../state'
import { Row, Section, Segmented, field, useConfirm } from '../../ui'
import { dmy } from '../manifest/data'
import { NumField } from './Security'

/** The country sets the defaults for tax areas, deadlines and exports; every value can be changed afterwards. */
export default function Country() {
  const { country, setCountry, ledger } = useApp()
  const { guarded } = useSession()
  const { ask, dialog } = useConfirm()
  const set = (p: Partial<CountryProfile>) => guarded('settings.edit.system', () => setCountry({ ...country, ...p }))
  const change = (id: CountryId) => {
    if (id === country.id) return
    const next = COUNTRY_PROFILES[id]
    ask({
      title: `Länderprofil ${next.name} übernehmen?`,
      lines: ['Alle Werte dieser Seite werden auf die Vorgaben des Landes gesetzt.', 'Jede Kostenstelle bekommt den entsprechenden Steuerbereich.'],
      confirm: 'Übernehmen', run: () => guarded('settings.edit.system', () => { for (const c of ledger.costCenters) ledger.patchCostCenter(c.id, { taxArea: mapTaxArea(c.taxArea ?? country.taxAreas[0], country, next) }); setCountry(next) }),
    })
  }
  return (
    <div className="max-w-3xl space-y-4">
      <Section title="Land"><Row label="Länderprofil"><Segmented<CountryId> value={country.id} onChange={change} options={[{ value: 'AT', label: 'Österreich' }, { value: 'DE', label: 'Deutschland' }]} /></Row></Section>
      <Section title="Fristen">
        <Row label="Belege aufbewahren"><NumField key={`r${country.retentionYears}`} label="Belege aufbewahren" value={country.retentionYears} onSave={(n) => set({ retentionYears: n })} /><span className="w-14 text-muted">Jahre</span></Row>
        <Row label="Gesetzliche Frist für bezahlte Gutscheine"><NumField key={`v${country.voucherYears}`} label="Frist für Gutscheine" value={country.voucherYears} onSave={(n) => set({ voucherYears: n })} /><span className="w-14 text-muted">Jahre</span></Row>
        <Row label="Jahresabschluss nach Ende des Rechnungsjahrs"><NumField key={`y${country.yearEndMonths}`} label="Frist Jahresabschluss" value={country.yearEndMonths} onSave={(n) => set({ yearEndMonths: n })} /><span className="w-14 text-muted">Monate</span></Row>
        <Row label="Verzugszinsen"><NumField key={`i${country.interestPct}`} label="Verzugszinsen" value={country.interestPct} onSave={(n) => set({ interestPct: n })} /><span className="w-14 text-muted">% / Jahr</span></Row>
      </Section>
      <Section title="Buchhaltung und Rechnungen">
        <Row label="Kontenplan">{country.chart}</Row>
        <Row label="Steuerbereiche" hint={country.taxAreas.join(' · ')} />
        <Row label="Format für die Steuerberatung"><select aria-label="Format" value={country.export} onChange={(e) => set({ export: e.target.value as CountryProfile['export'] })} className={field}><option>BMD</option><option>DATEV</option></select></Row>
        <Row label="Hinweis auf Rechnungen"><input aria-label="Hinweis auf Rechnungen" defaultValue={country.invoiceNote} key={country.invoiceNote} onBlur={(e) => e.target.value.trim() && e.target.value !== country.invoiceNote && set({ invoiceNote: e.target.value.trim() })} className={`${field} w-full sm:w-96`} /></Row>
      </Section>
      <Section title="Gesetzliche Grenzen">
        {country.limits.map((l) => (
          <Row key={l.id} label={l.name} hint={`gültig ab ${dmy(l.since)} · ${l.areas.join(', ')}`}>
            <NumField key={l.amount} label={l.name} width="w-28" value={l.amount} onSave={(n) => set({ limits: country.limits.map((x) => (x.id === l.id ? { ...x, amount: n } : x)) })} /><span className="w-14 text-muted" title={eur(l.amount)}>€ / Jahr</span>
          </Row>
        ))}
      </Section>
      {dialog}
    </div>
  )
}
