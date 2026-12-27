/**
 * Operation kinds (Betriebsarten) of the club: what a flight is (jump operation, charter, training, maintenance ...) and who pays it. Name,
 * booking and state are club settings; the price per flight minute is kept at each aircraft (Flugzeug > Kosten). Both are versioned with a
 * first day of validity, today or later: a flight is always calculated with the version of its day.
 */
import { areaOn, type Area, type ModulesConfig } from './modules'

export type SplitTarget = { kind: 'pilot' } | { kind: 'costCenter'; id: string }
export interface SplitPart { target: SplitTarget; percent: number }
/** Valid from a day (ISO). `price` null: from then on the aircraft does not fly in this kind. */
export interface PriceVersion { since: string; price: number | null }
export interface SplitVersion { since: string; split: SplitPart[] }
export interface OperationKind {
  id: string; name: string
  /** EUR per flight minute by aircraft registration, every version. An aircraft without a price cannot fly in this kind. */
  prices: Record<string, PriceVersion[]>
  /** Who pays, every version; the percentages add up to 100. */
  splits: SplitVersion[]
  /** The operation the kind belongs to; it is not offered when that operation is switched off. No area: always possible (e.g. maintenance). */
  area?: Area
  /** The kind of the flights that come from the manifest (jump operation). Exactly one; it cannot be archived, and only jump aircraft fly in it. */
  manifest?: boolean
  /** Can be chosen when a flight is started or logged. */
  active: boolean
  /** Used once and no longer wanted: kept for the old flights. */
  archived?: boolean
}

/** The day of the prototype. */
export const TODAY = '2026-11-07'
/** dd.MM.yyyy → ISO */
export const isoOf = (d: string) => (d.includes('-') ? d : d.split('.').reverse().join('-'))

const PILOT: SplitPart[] = [{ target: { kind: 'pilot' }, percent: 100 }]
const Y26 = '2026-01-01'
const at = (price: number, ...older: PriceVersion[]): PriceVersion[] => [...older, { since: Y26, price }]
export const DEFAULT_KINDS: OperationKind[] = [
  { id: 'k-sprung', name: 'Sprungbetrieb', prices: { 'OE-DZA': at(5.15), 'OE-AXB': at(9.8) }, manifest: true, area: 'skydive', active: true, splits: [{ since: Y26, split: [{ target: { kind: 'costCenter', id: 'cc-sport' }, percent: 100 }] }] },
  { id: 'k-charter', name: 'Charter', prices: { 'OE-DZA': at(5.15, { since: '2025-01-01', price: 4.8 }), 'OE-KFR': at(3.9, { since: '2025-01-01', price: 3.7 }) }, area: 'charter', active: true, splits: [{ since: '2025-01-01', split: PILOT }] },
  { id: 'k-schulung', name: 'Schulung', prices: { 'OE-DZA': at(4), 'OE-KFR': at(3.2) }, area: 'training', active: true, splits: [{ since: Y26, split: PILOT }] },
  { id: 'k-privat', name: 'Privat', prices: { 'OE-DZA': at(5.15), 'OE-KFR': at(3.9) }, area: 'charter', active: true, splits: [{ since: Y26, split: PILOT }] },
  { id: 'k-wartung', name: 'Wartungsflug', prices: { 'OE-DZA': at(5.15), 'OE-KFR': at(3.9), 'OE-AXB': at(9.8) }, active: true, splits: [{ since: Y26, split: [{ target: { kind: 'pilot' }, percent: 50 }, { target: { kind: 'costCenter', id: 'cc-verein' }, percent: 50 }] }] },
]

/** The version valid on a day: the last one that started by then. */
export const validOn = <T extends { since: string }>(list: T[] | undefined, iso: string): T | undefined => [...(list ?? [])].sort((a, b) => b.since.localeCompare(a.since)).find((v) => v.since <= iso)
export const nextAfter = <T extends { since: string }>(list: T[] | undefined, iso: string): T | undefined => [...(list ?? [])].sort((a, b) => a.since.localeCompare(b.since)).find((v) => v.since > iso)
/** Adds a version; one with the same first day is replaced (only a version that has not been used yet can have that day). */
export const addVersion = <T extends { since: string }>(list: T[] | undefined, v: T): T[] => [...(list ?? []).filter((x) => x.since !== v.since), v].sort((a, b) => a.since.localeCompare(b.since))

export const priceOf = (k: OperationKind | undefined, reg: string, iso = TODAY): number | undefined => validOn(k?.prices[reg], iso)?.price ?? undefined
export const splitOn = (k: OperationKind | undefined, iso = TODAY): SplitPart[] => (k && (validOn(k.splits, iso) ?? k.splits[0])?.split) ?? PILOT

/** A line of the booking proposal of a flight. */
export interface SplitLine { who: string; memberId?: string; /** A part on a cost center: which one (the name in `who` is only the label). */ costCenterId?: string; percent: number }

/** The booking proposal of a flight of this kind: the pilot's Betriebskonto and/or cost centers. Unknown kinds fall back to the pilot. */
export function splitFor(kinds: OperationKind[], ccName: (id: string) => string, memberIdOf: (name: string) => string | undefined, kindName: string, pilot: string, iso = TODAY): SplitLine[] {
  return splitOn(kinds.find((k) => k.name === kindName), iso).map((p) => (p.target.kind === 'pilot' ? { who: `Betriebskonto ${pilot}`, memberId: memberIdOf(pilot), percent: p.percent } : { who: `Kostenstelle ${ccName(p.target.id)}`, costCenterId: p.target.id, percent: p.percent }))
}
/** Price per minute of this kind with this aircraft on a day; 0 when there is none. */
export const rateFor = (kinds: OperationKind[], kindName: string, reg: string, iso = TODAY) => priceOf(kinds.find((k) => k.name === kindName), reg, iso) ?? 0
/** The kinds a flight with this aircraft can have: switched on, with a price for the aircraft and in an operation the club runs. */
export const offeredFor = (kinds: OperationKind[], reg: string, modules: ModulesConfig, iso = TODAY) => kinds.filter((k) => k.active && !k.archived && priceOf(k, reg, iso) !== undefined && areaOn(modules, k.area))
export const splitSum = (split: SplitPart[]) => split.reduce((n, p) => n + p.percent, 0)
