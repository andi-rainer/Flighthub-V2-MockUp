// Club-wide settings that are plain values: security of public devices and the country profile.

/** Minutes, except `maxWrong`. The club sets them under Vereinseinstellungen > Sicherheit. */
export interface SecuritySettings { idleMin: number; maxMin: number; elevatedMin: number; maxWrong: number; lockMin: number; qrLogin: boolean }
export const DEFAULT_SECURITY: SecuritySettings = { idleMin: 30, maxMin: 180, elevatedMin: 15, maxWrong: 5, lockMin: 5, qrLogin: true }

/** When the app warns about an aircraft, and the limits of reservations (0: no limit). `life`: three levels of a used interval or life in percent. */
export interface AircraftRules { docWarn: number; docUrgent: number; life: [number, number, number]; maxHours: number; leadDays: number }
export const DEFAULT_AIRCRAFT_RULES: AircraftRules = { docWarn: 45, docUrgent: 5, life: [80, 90, 95], maxHours: 0, leadDays: 0 }

export type CountryId = 'AT' | 'DE'
/** A statutory limit is data with a validity date, never code. `per`: which turnover is compared with it. */
export interface LegalLimit { id: string; name: string; amount: number; since: string; per: 'umsatz' | 'bar'; areas: string[] }
/** Defaults of a country. The club can change every value. */
export interface CountryProfile {
  id: CountryId; name: string
  registerLabel: string
  /** Tax areas a cost center can belong to; the first one is the default for new cost centers. */
  taxAreas: string[]
  chart: string
  retentionYears: number
  /** Statutory claim on a paid voucher, in years: the app warns before one is written off earlier. */
  voucherYears: number
  yearEndMonths: number
  interestPct: number
  export: 'BMD' | 'DATEV'
  invoiceNote: string
  limits: LegalLimit[]
}
export const COUNTRY_PROFILES: Record<CountryId, CountryProfile> = {
  AT: {
    id: 'AT', name: 'Österreich', registerLabel: 'ZVR-Zahl',
    taxAreas: ['Vereinsbereich', 'Unentbehrlicher Hilfsbetrieb', 'Entbehrlicher Hilfsbetrieb', 'Begünstigungsschädlicher Betrieb'],
    chart: 'Einheitskontenrahmen, gekürzt für Vereine', retentionYears: 7, voucherYears: 30, yearEndMonths: 5, interestPct: 4, export: 'BMD',
    invoiceNote: 'Der Verein ist gemeinnützig und nicht umsatzsteuerpflichtig.',
    limits: [
      { id: 'at-frei', name: 'Freibetrag entbehrliche Hilfsbetriebe', amount: 10000, since: '2016-01-01', per: 'umsatz', areas: ['Entbehrlicher Hilfsbetrieb'] },
      { id: 'at-schad', name: 'Begünstigungsschädliche Betriebe', amount: 100000, since: '2024-01-01', per: 'umsatz', areas: ['Begünstigungsschädlicher Betrieb'] },
      { id: 'at-rk-um', name: 'Registrierkasse: Jahresumsatz', amount: 15000, since: '2016-01-01', per: 'umsatz', areas: ['Entbehrlicher Hilfsbetrieb', 'Begünstigungsschädlicher Betrieb'] },
      { id: 'at-rk-bar', name: 'Registrierkasse: Barumsatz (mit Karte)', amount: 7500, since: '2016-01-01', per: 'bar', areas: ['Entbehrlicher Hilfsbetrieb', 'Begünstigungsschädlicher Betrieb'] },
    ],
  },
  DE: {
    id: 'DE', name: 'Deutschland', registerLabel: 'Registernummer',
    taxAreas: ['Ideeller Bereich', 'Vermögensverwaltung', 'Zweckbetrieb', 'Wirtschaftlicher Geschäftsbetrieb'],
    chart: 'SKR 42', retentionYears: 10, voucherYears: 3, yearEndMonths: 12, interestPct: 5, export: 'DATEV',
    invoiceNote: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.',
    limits: [{ id: 'de-wgb', name: 'Wirtschaftlicher Geschäftsbetrieb', amount: 50000, since: '2026-01-01', per: 'umsatz', areas: ['Wirtschaftlicher Geschäftsbetrieb'] }],
  },
}
/** The club starts as an Austrian one. Tandem is kept as Hilfsbetrieb (Zweckbetrieb in Germany). */
export const DEFAULT_COUNTRY = COUNTRY_PROFILES.AT
const TO_DE = [0, 2, 2, 3], TO_AT = [0, 0, 1, 3]
/** The tax area of another country that corresponds to this one. */
export const mapTaxArea = (area: string, from: CountryProfile, to: CountryProfile) => {
  if (from.id === to.id) return area
  return to.taxAreas[(to.id === 'DE' ? TO_DE : TO_AT)[Math.max(0, from.taxAreas.indexOf(area))]]
}
