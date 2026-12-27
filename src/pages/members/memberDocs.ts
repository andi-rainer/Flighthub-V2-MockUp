import { members } from '../../data'
import { F } from '../../permissions'

// ---------- Document types and duties per function (Mitglieder > Dokumente und Pflichten) ----------
/** How long a document of a type is valid: an expiry date, a fixed time from the day of issue, or without end. */
export type Validity = 'datum' | 'dauer' | 'unbefristet'
export interface DocType { id: string; name: string; validity: Validity; /** Only `dauer`. */ months?: number; /** Days before the expiry from which it counts as running out. */ warnDays: number }
export const initialDocTypes: DocType[] = [
  { id: 'd-med1', name: 'Medical Klasse 1', validity: 'datum', warnDays: 45 },
  { id: 'd-med2', name: 'Medical Klasse 2', validity: 'datum', warnDays: 45 },
  { id: 'd-ppl', name: 'Pilotenlizenz', validity: 'datum', warnDays: 60 },
  { id: 'd-drop', name: 'Absetzberechtigung', validity: 'datum', warnDays: 60 },
  { id: 'd-fi', name: 'Lehrberechtigung', validity: 'datum', warnDays: 60 },
  { id: 'd-jump', name: 'Sprunglizenz', validity: 'datum', warnDays: 30 },
  { id: 'd-tm', name: 'Tandem-Berechtigung', validity: 'datum', warnDays: 45 },
  { id: 'd-first', name: 'Erste Hilfe', validity: 'dauer', months: 24, warnDays: 30 },
]
/** A function needs one document, or one of several. `ruht`: without it the person cannot be chosen for what the function allows. */
export interface Requirement { id: string; anyOf: string[]; must: boolean; effect: 'hinweis' | 'ruht' }
export type Requirements = Record<string, Requirement[]>
const req = (id: string, anyOf: string[], must = true, effect: Requirement['effect'] = 'ruht'): Requirement => ({ id, anyOf, must, effect })
export const initialRequirements: Requirements = {
  [F.PILOT]: [req('r1', ['d-ppl']), req('r2', ['d-med1', 'd-med2'])],
  [F.SKYDIVE_PILOT]: [req('r3', ['d-ppl']), req('r4', ['d-med1', 'd-med2']), req('r5', ['d-drop'], true, 'hinweis')],
  [F.FLIGHT_INSTRUCTOR]: [req('r6', ['d-fi'], false, 'hinweis')],
  [F.TANDEM_MASTER]: [req('r7', ['d-tm']), req('r8', ['d-jump'])],
  [F.SPORT_JUMPER]: [req('r9', ['d-jump'], true, 'hinweis')],
}
export const requirementText = (r: Requirement, types: DocType[]) => r.anyOf.map((id) => types.find((t) => t.id === id)?.name ?? '?').join(' oder ')

// ---------- Documents of a member ----------
/** What happened to a document of a member (history, newest last). */
export interface DocEvent { at: string; by: string; text: string }
/** A newer document that a member announced and that still has to be checked against the original. */
export interface Submission { issued?: string; expires: string; number?: string; by: string; at: string }
/**
 * A licence, medical or other document of a member. `expires` is ISO, empty for documents without end. No file is stored (privacy): a person
 * who checked the original confirms it, and that is in the history.
 */
export interface MemberDoc { id: string; typeId: string; issued?: string; expires: string; number?: string; history: DocEvent[]; submitted?: Submission }

export type DocState = 'ok' | 'bald' | 'abgelaufen'
export type MemberDocView = MemberDoc & { label: string; state: DocState }
export const STATE_LABEL: Record<DocState, string> = { ok: 'gültig', bald: 'läuft bald ab', abgelaufen: 'abgelaufen' }
export const STATE_TONE = { ok: 'ok', bald: 'warn', abgelaufen: 'bad' } as const

export function docStateOf(expires: string, warnDays: number, todayIso: string): DocState {
  if (!expires) return 'ok'
  if (expires < todayIso) return 'abgelaufen'
  return (Date.parse(expires) - Date.parse(todayIso)) / 86400000 <= warnDays ? 'bald' : 'ok'
}
export const viewDocs = (docs: MemberDoc[], types: DocType[], todayIso: string): MemberDocView[] =>
  docs.map((d) => { const t = types.find((x) => x.id === d.typeId); return { ...d, label: t?.name ?? 'Dokument', state: docStateOf(d.expires, t?.warnDays ?? 45, todayIso) } })

/** Where a person stands with one requirement of a function. The best fitting document counts when one of several is enough. */
export interface DutyState { fn: string; req: Requirement; state: DocState | 'fehlt'; label: string; doc?: MemberDocView; /** The function rests because of it. */ rests: boolean }
export function dutyStates(fns: string[], reqs: Requirements, docs: MemberDocView[], types: DocType[]): DutyState[] {
  const order = { ok: 0, bald: 1, abgelaufen: 2 }
  return fns.flatMap((fn) => (reqs[fn] ?? []).map((r): DutyState => {
    const doc: MemberDocView | undefined = docs.filter((d) => r.anyOf.includes(d.typeId)).sort((a, b) => order[a.state] - order[b.state]).at(0)
    const state: DutyState['state'] = doc?.state ?? 'fehlt'
    return { fn, req: r, state, doc, label: doc?.label ?? requirementText(r, types), rests: r.must && r.effect === 'ruht' && (state === 'fehlt' || state === 'abgelaufen') }
  }))
}
export const dutyText = (d: Pick<DutyState, 'label' | 'state'>) => `${d.label} ${d.state === 'fehlt' ? 'fehlt' : d.state === 'abgelaufen' ? 'abgelaufen' : d.state === 'bald' ? 'läuft bald ab' : 'gültig'}`

/** The one thing the manifest shows next to a person: the first document that needs attention, and whether a newer one waits for a check. */
export function docIssue(docs: MemberDocView[]): { label: string; tone: 'bad' | 'warn' } | null {
  const bad = docs.filter((d) => d.state === 'abgelaufen')
  if (bad.length === 0) return null
  const first = bad[0]
  const more = bad.length > 1 ? ` +${bad.length - 1}` : ''
  return first.submitted ? { label: `${first.label}: zur Prüfung${more}`, tone: 'warn' } : { label: `${first.label} abgelaufen${more}`, tone: 'bad' }
}

const iso = (dmy: string) => dmy.split('.').reverse().join('-')
export const seedMemberDocs: Record<string, MemberDoc[]> = Object.fromEntries(members.map((m) => [m.id, m.docs.map((d, i): MemberDoc => ({
  id: `${m.id}-${i}`, typeId: d.type, number: d.number, expires: iso(d.expires), history: [{ at: '2026-01-12', by: 'Eva Steiner', text: 'Erfasst, Original geprüft' }],
  ...(m.id === 'm5' && d.type === 'd-med2' ? { submitted: { expires: '2028-11-19', by: 'Eva Steiner', at: '2026-11-06' } } : {}),
}))]))
