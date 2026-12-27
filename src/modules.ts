/**
 * The modules a club uses, and their parts. Everything that belongs to a module (menu items, pages, operation kinds, mails, functions,
 * permissions, dashboard blocks) follows these switches; members, aircraft, the logbook, forms and finance are always there.
 * Switching off hides, it never deletes: all data stays and comes back when the module is switched on again.
 */
export type Area = 'skydive' | 'sport' | 'tandem' | 'ticketSale' | 'voucherSale' | 'charter' | 'training' | 'applications' | 'vat'
export type ModulesConfig = Record<Area, boolean>
export const DEFAULT_MODULES: ModulesConfig = { skydive: true, sport: true, tandem: true, ticketSale: true, voucherSale: true, charter: true, training: true, applications: true, vat: false }

/** A part only counts while the module it belongs to is on. */
export const PARENT: Partial<Record<Area, Area>> = { sport: 'skydive', tandem: 'skydive', ticketSale: 'tandem', voucherSale: 'tandem', training: 'charter' }
/** Of each group at least one stays on: without Sprungbetrieb and Charterbetrieb the app has no purpose, without a part Sprungbetrieb has none. */
const GROUPS: Area[][] = [['skydive', 'charter'], ['sport', 'tandem']]

export const AREA_NAME: Record<Area, string> = {
  skydive: 'Sprungbetrieb', sport: 'Sportspringer', tandem: 'Tandem', ticketSale: 'Ticketverkauf', voucherSale: 'Gutscheinverkauf', charter: 'Charterbetrieb', training: 'Schulung',
  applications: 'Online-Anträge', vat: 'Umsatzsteuer',
}
/** What disappears when the module is switched off, shown in the confirmation. */
export const AREA_HIDES: Record<Area, string[]> = {
  skydive: ['Manifest und Tandem-Check-in', 'Tickets, Gutscheine und Shop', 'Betriebsart Sprungbetrieb', 'Funktionen, Rechte und Mails des Sprungbetriebs', 'Springergewicht in den Flugzeug-Details', 'Sprungtage in den Reservierungen'],
  sport: ['Check-in und Verrechnung der Sportspringer', 'Funktionen Sportspringer und Skydive-Instruktor', 'Recht „Sportspringer“'],
  tandem: ['Tandem-Buchungen und Tandem-Check-in', 'Tickets, Gutscheine und Shop', 'Funktion und Recht „Tandem-Master“', 'Mails zum Verkauf und zum Tandem'],
  ticketSale: ['Terminbuchung im Shop'],
  voucherSale: ['Gutscheinkauf im Shop; verkaufte Gutscheine bleiben einlösbar'],
  charter: ['Reservierungen durch Mitglieder', 'Betriebsarten Charter, Privat und Schulung', 'Rechte und Mails zu Reservierungen'],
  training: ['Betriebsart Schulung', 'Funktion Fluglehrer'],
  applications: ['Öffentliche Antragsseite und Links per Mail; Anträge am Tablet und auf Papier bleiben'],
  vat: ['Steuersätze, Vorsteuer und die Auswertung je Meldezeitraum'],
}

/** True when the thing is not tied to a module, or the module (and the one it is part of) is on. */
export const areaOn = (m: ModulesConfig, area?: Area): boolean => !area || (m[area] && areaOn(m, PARENT[area]))
/** The last one of its group that is on cannot be switched off. */
export const lastOn = (m: ModulesConfig, area: Area) => { const g = GROUPS.find((x) => x.includes(area)); return !!g && m[area] && g.filter((x) => m[x]).length === 1 }
