import type { Area } from '../../modules'
import { F } from '../../permissions'

// The catalog of all mails, grouped by topic. Vereinseinstellungen > Benachrichtigungen.

export type Lang = 'de' | 'en'
export const TOPICS = ['Konto', 'Mitgliedschaft', 'Reservierung und Flug', 'Flugzeug', 'Sprungtag', 'Verkauf'] as const
export type Topic = (typeof TOPICS)[number]
export interface Mail {
  id: string; topic: Topic; name: string
  when: string; to: string
  /** A mandatory mail (contract, purchase, invoice ...) cannot be switched off. */
  must: boolean; defaultOn: boolean
  /** Hidden while this module is off. */
  area?: Area
  /** Internal mail: the function that receives it can be chosen. */
  toFn?: string
  /** The time of the mail can be set. */
  time?: { value: number; unit: 'Tage' | 'Minuten'; before: string }
  attachment?: string
  subject: Record<Lang, string>; body: Record<Lang, string>
}
/** What the club changed: on or off, recipient, time, texts. */
export interface MailSetting { on?: boolean; toFn?: string; time?: number; text?: Partial<Record<Lang, { subject: string; body: string }>> }
export type MailSettings = Record<string, MailSetting>
export const isSent = (m: Mail, s: MailSettings) => m.must || (s[m.id]?.on ?? m.defaultOn)

type Opt = Partial<Pick<Mail, 'must' | 'defaultOn' | 'area' | 'toFn' | 'time' | 'attachment'>>
const m = (id: string, topic: Topic, name: string, when: string, to: string, opt: Opt, de: [string, string], en: [string, string]): Mail =>
  ({ id, topic, name, when, to, must: false, defaultOn: true, ...opt, subject: { de: de[0], en: en[0] }, body: { de: de[1], en: en[1] } })
const must = { must: true }
const sale = { must: true, area: 'tandem' as Area }

export const mails: Mail[] = [
  // ---------- Konto ----------
  m('account_statement', 'Konto', 'Monatsabrechnung', 'mit dem Monatsabschluss, bei Bewegung oder Saldo', 'Mitglied mit Betriebskonto', { ...must, attachment: 'Abrechnung als PDF' },
    ['Deine Abrechnung {Monat}', 'Hallo {Vorname}, anbei deine Abrechnung für {Monat}. Kontostand: {Kontostand}.'], ['Your statement {Monat}', 'Hi {Vorname}, your statement for {Monat} is attached. Balance: {Kontostand}.']),
  m('account_minus', 'Konto', 'Konto im Minus nach Sprungtag', 'beim Festschreiben eines Sprungtags, wenn das Konto dadurch im Minus ist', 'Mitglied', { area: 'skydive' },
    ['Dein Konto ist im Minus', 'Hallo {Vorname}, nach dem Sprungtag {Datum} steht dein Betriebskonto bei {Kontostand}. Einzahlen: {Link}'], ['Your account is in the red', 'Hi {Vorname}, after the jump day {Datum} your account balance is {Kontostand}. Top up: {Link}']),
  m('dunning', 'Konto', 'Zahlungserinnerung und Mahnung', 'nach Freigabe des Mahnlaufs', 'Mitglied oder Kunde', { ...must, attachment: 'Mahnung als PDF' },
    ['Offener Betrag {Betrag}', 'Hallo {Vorname}, für {Betrag} ist noch keine Zahlung eingegangen. Neue Frist: {Datum}.'], ['Open amount {Betrag}', 'Hi {Vorname}, we have not received {Betrag} yet. New due date: {Datum}.']),
  m('invoice', 'Konto', 'Rechnung oder Gutschrift', 'wenn sie ausgestellt ist', 'Empfänger der Rechnung', { ...must, attachment: 'Rechnung als PDF' },
    ['Rechnung {Code}', 'Hallo {Vorname}, anbei deine Rechnung {Code} über {Betrag}.'], ['Invoice {Code}', 'Hi {Vorname}, your invoice {Code} for {Betrag} is attached.']),
  m('expense_decision', 'Konto', 'Auslage entschieden oder Rückfrage', 'wenn der Kassier entscheidet oder nachfragt', 'Mitglied', {},
    ['Deine Auslage vom {Datum}', 'Hallo {Vorname}, zu deiner Auslage über {Betrag} gibt es Neuigkeiten: {Link}'], ['Your expense of {Datum}', 'Hi {Vorname}, there is news about your expense of {Betrag}: {Link}']),
  // ---------- Mitgliedschaft ----------
  m('invite', 'Mitgliedschaft', 'Einladung mit Zugangslink', 'wenn ein Mitglied eingeladen wird', 'neues Mitglied', must,
    ['Willkommen bei FlightHub', 'Hallo {Vorname}, richte hier deinen Zugang ein: {Link}. Der Link gilt bis {Datum}.'], ['Welcome to FlightHub', 'Hi {Vorname}, set up your access here: {Link}. The link is valid until {Datum}.']),
  m('application_link', 'Mitgliedschaft', 'Link zum Antrag', 'wenn ein Antrag per Mail gesendet wird', 'Antragsteller', { ...must, area: 'applications' },
    ['Dein Antrag', 'Hallo, hier geht es zu deinem Antrag: {Link}. Der Link gilt 72 Stunden.'], ['Your application', 'Hello, here is your application: {Link}. The link is valid for 72 hours.']),
  m('application_decided', 'Mitgliedschaft', 'Antrag genehmigt oder abgelehnt', 'mit der Entscheidung', 'Antragsteller', { ...must, attachment: 'Unterschriebener Antrag' },
    ['Dein Antrag ist entschieden', 'Hallo {Vorname}, dein Antrag wurde bearbeitet. Das Ergebnis: {Link}'], ['Your application was decided', 'Hi {Vorname}, your application was processed. The result: {Link}']),
  m('fee_invoice', 'Mitgliedschaft', 'Beitragsvorschreibung', 'nach Freigabe des Beitragslaufs', 'Mitglied', { ...must, attachment: 'Vorschreibung als PDF' },
    ['Dein Mitgliedsbeitrag', 'Hallo {Vorname}, anbei die Vorschreibung über {Betrag}, fällig am {Datum}.'], ['Your membership fee', 'Hi {Vorname}, attached is the invoice for {Betrag}, due on {Datum}.']),
  m('doc_expiring', 'Mitgliedschaft', 'Dokument läuft ab', 'vor dem Ablauf, nach der Vorwarnzeit der Dokumentart', 'Mitglied', {},
    ['Dein {Dokument} läuft ab', 'Hallo {Vorname}, dein {Dokument} läuft am {Datum} ab. Neues Dokument melden: {Link}'], ['Your {Dokument} expires', 'Hi {Vorname}, your {Dokument} expires on {Datum}. Report a new one: {Link}']),
  m('doc_submitted', 'Mitgliedschaft', 'Dokument zur Prüfung gemeldet', 'wenn ein Mitglied ein neues Dokument meldet', 'Funktion', { toFn: F.SECRETARY },
    ['{Name}: {Dokument} prüfen', '{Name} hat ein neues Dokument gemeldet: {Dokument}, gültig bis {Datum}.'], ['{Name}: check {Dokument}', '{Name} reported a new document: {Dokument}, valid until {Datum}.']),
  // ---------- Reservierung und Flug ----------
  m('reservation_promoted', 'Reservierung und Flug', 'Reservierung rückt nach', 'wenn eine Standby-Reservierung aktiv wird', 'Inhaber der Reservierung', { area: 'charter' },
    ['Deine Reservierung ist aktiv', 'Hallo {Vorname}, du bist nachgerückt: {Datum}, {Uhrzeit}.'], ['Your reservation is active', 'Hi {Vorname}, you moved up: {Datum}, {Uhrzeit}.']),
  m('reservation_kicked', 'Reservierung und Flug', 'Reservierung auf Standby', 'wenn eine vorrangige Buchung sie verdrängt', 'Inhaber der Reservierung', { must: true, area: 'charter' },
    ['Deine Reservierung wurde verschoben', 'Hallo {Vorname}, du stehst jetzt auf Standby, Position {Position}.'], ['Your reservation was bumped', 'Hi {Vorname}, you are on standby, position {Position}.']),
  m('afp_reminder', 'Reservierung und Flug', 'Erinnerung: Flug vorbereiten', 'vor dem Flug, solange kein AFP freigegeben ist', 'Pilot', { time: { value: 60, unit: 'Minuten', before: 'vor dem Flug' } },
    ['Dein Flug um {Uhrzeit}', 'Hallo {Vorname}, dein Flug beginnt um {Uhrzeit}. AFP vorbereiten: {Link}'], ['Your flight at {Uhrzeit}', 'Hi {Vorname}, your flight starts at {Uhrzeit}. Prepare the AFP: {Link}']),
  m('afp_released', 'Reservierung und Flug', 'AFP freigegeben', 'mit der Freigabe, auch nach einer Änderung', 'Pilot', { attachment: 'AFP als PDF' },
    ['Dein AFP für {Uhrzeit}', 'Hallo {Vorname}, im Anhang findest du das unterschriebene AFP.'], ['Your AFP for {Uhrzeit}', 'Hi {Vorname}, the signed AFP is attached.']),
  // ---------- Flugzeug ----------
  m('maintenance_due', 'Flugzeug', 'Wartung fällig', 'bei 80, 90 und 95 % des Intervalls', 'Funktion', { toFn: F.CHIEF_PILOT },
    ['{Flugzeug}: Wartung fällig', 'Für {Flugzeug} ist bald eine Wartung fällig: {Link}'], ['{Flugzeug}: maintenance due', 'Maintenance of {Flugzeug} is due soon: {Link}']),
  m('aircraft_doc_due', 'Flugzeug', 'Flugzeugdokument läuft ab', '45 und 5 Tage vor dem Ablauf', 'Funktion', { toFn: F.CHIEF_PILOT },
    ['{Flugzeug}: {Dokument} läuft ab', '{Dokument} von {Flugzeug} läuft am {Datum} ab.'], ['{Flugzeug}: {Dokument} expires', '{Dokument} of {Flugzeug} expires on {Datum}.']),
  // ---------- Sprungtag ----------
  m('duty_reminder', 'Sprungtag', 'Erinnerung an einen Dienst', 'vor dem Sprungtag', 'eingeteilte Mitglieder', { area: 'skydive', time: { value: 3, unit: 'Tage', before: 'vorher' } },
    ['Dein Dienst am {Datum}', 'Hallo {Vorname}, du bist am {Datum} eingeteilt: {Link}'], ['Your duty on {Datum}', 'Hi {Vorname}, you are on duty on {Datum}: {Link}']),
  m('day_cancelled', 'Sprungtag', 'Sprungtag abgesagt', 'wenn ein Sprungtag abgesagt wird', 'Dienste, Piloten und Sportspringer des Tages', { area: 'skydive' },
    ['Sprungtag {Datum} abgesagt', 'Hallo {Vorname}, der Sprungtag am {Datum} findet nicht statt.'], ['Jump day {Datum} cancelled', 'Hi {Vorname}, the jump day on {Datum} will not take place.']),
  m('day_check', 'Sprungtag', 'Tagesabschluss prüfen', 'wenn ein Sprungtag abgeschlossen ist', 'Funktion', { area: 'skydive', toFn: F.TREASURER },
    ['Sprungtag {Datum} prüfen', 'Der Sprungtag {Datum} ist abgeschlossen und wartet auf die Prüfung: {Link}'], ['Check jump day {Datum}', 'The jump day {Datum} is closed and waits for the check: {Link}']),
  m('signed_agreement_internal', 'Sprungtag', 'Unterschriebener Vertrag an den Verein', 'direkt nach der Unterschrift', 'Funktion', { area: 'tandem', toFn: F.MANIFEST_COORDINATOR, attachment: 'Unterschriebenes PDF' },
    ['Neuer Vertrag: {Name}', 'Ein Gast hat unterschrieben. PDF im Anhang.'], ['New agreement: {Name}', 'A guest signed. PDF attached.']),
  // ---------- Verkauf ----------
  m('ticket', 'Verkauf', 'Ticket gekauft', 'sofort nach dem Kauf', 'Käufer', { ...sale, attachment: 'Ticket und Rechnung' },
    ['Deine Buchung {Code}', 'Hallo {Vorname}, danke für deine Buchung. Dein Sprungtag: {Datum}. Deine Buchung: {Link}'], ['Your booking {Code}', 'Hi {Vorname}, thanks for your booking. Your jump day: {Datum}. Your booking: {Link}']),
  m('voucher', 'Verkauf', 'Gutschein gekauft', 'sofort nach dem Kauf', 'Käufer', { ...sale, attachment: 'Gutschein, Rechnung, Widerrufsbelehrung' },
    ['Dein Gutschein {Code}', 'Hallo {Vorname}, im Anhang findest du deinen Gutschein, gültig bis {Ablaufdatum}. Termin wählen: {Link}'], ['Your voucher {Code}', 'Hi {Vorname}, your voucher is attached, valid until {Ablaufdatum}. Pick a date: {Link}']),
  m('transfer_open', 'Verkauf', 'Überweisung offen', 'nach dem Kauf mit Überweisung', 'Käufer', sale,
    ['Bitte überweisen: {Betrag}', 'Hallo {Vorname}, bitte überweise {Betrag} mit der Referenz {Code} bis {Datum}.'], ['Please transfer {Betrag}', 'Hi {Vorname}, please transfer {Betrag} with the reference {Code} until {Datum}.']),
  m('booking', 'Verkauf', 'Termin gebucht oder geändert', 'wenn ein Termin feststeht oder sich ändert', 'Käufer und Gast', { ...sale, attachment: 'Kalenderdatei' },
    ['Dein Termin am {Datum}', 'Hallo {Vorname}, dein Sprung ist am {Datum} um {Uhrzeit} (vorher: {AlterTermin}).'], ['Your date: {Datum}', 'Hi {Vorname}, your jump is on {Datum} at {Uhrzeit} (was: {AlterTermin}).']),
  m('booking_reminder', 'Verkauf', 'Erinnerung vor dem Termin', 'vor dem Sprungtag', 'Gast', { area: 'tandem', attachment: 'Vertrag zum Lesen', time: { value: 3, unit: 'Tage', before: 'vorher' } },
    ['Bald geht es los: {Datum}', 'Hallo {Vorname}, Treffpunkt und Checkliste für deinen Sprung am {Datum}: {Link}'], ['Almost time: {Datum}', 'Hi {Vorname}, meeting point and checklist for your jump on {Datum}: {Link}']),
  m('flight_ready', 'Verkauf', 'Flug bereit', 'wenn der Flug ins Boarding geht', 'Gäste auf diesem Flug', { area: 'tandem', defaultOn: false },
    ['Dein Flug ist bereit', 'Hallo {Vorname}, bitte komm jetzt zum Boarding.'], ['Your flight is ready', 'Hi {Vorname}, please come to boarding now.']),
  m('tandem_postponed', 'Verkauf', 'Sprungtag abgesagt oder Sprung verschoben', 'bei Absage des Tages oder wenn ein Tandem nicht stattfand', 'Käufer und Gast', sale,
    ['Tandem verschoben: {Code}', 'Hallo {Vorname}, dein Tandemsprung am {AlterTermin} konnte nicht stattfinden. {Code} bleibt gültig. Neuer Termin: {Datum}. Falls noch offen, wähle hier einen Termin: {Link}'],
    ['Tandem postponed: {Code}', 'Hi {Vorname}, your tandem jump on {AlterTermin} could not take place. {Code} stays valid. New date: {Datum}. If still open, pick a date here: {Link}']),
  m('signed_agreement_customer', 'Verkauf', 'Vertrag unterschrieben', 'direkt nach der Unterschrift', 'Gast', { ...sale, attachment: 'Unterschriebenes PDF' },
    ['Dein unterschriebener Vertrag', 'Hallo {Vorname}, anbei dein unterschriebener Beförderungsvertrag.'], ['Your signed agreement', 'Hi {Vorname}, attached is your signed carriage agreement.']),
  m('jump_completed', 'Verkauf', 'Nach dem Sprung', 'nach der Landung', 'Gast', { area: 'tandem', attachment: 'Urkunde' },
    ['Danke fürs Mitspringen', 'Hallo {Vorname}, hier ist deine Urkunde: {Link}.'], ['Thanks for jumping', 'Hi {Vorname}, here is your certificate: {Link}.']),
  m('no_show', 'Verkauf', 'Nicht erschienen', 'beim Abschluss des Sprungtags', 'Käufer', sale,
    ['Du warst nicht da: {Code}', 'Hallo {Vorname}, du bist am {Datum} nicht erschienen. Bitte melde dich bei uns: {Kontakt}'], ['We missed you: {Code}', 'Hi {Vorname}, you did not show up on {Datum}. Please contact us: {Kontakt}']),
  m('refund', 'Verkauf', 'Storno oder Erstattung', 'wenn storniert oder erstattet wird', 'Käufer', { ...sale, attachment: 'Gutschrift' },
    ['Erstattung {Code}', 'Hallo {Vorname}, {Code} ist storniert. Du bekommst {Betrag} zurück.'], ['Refund {Code}', 'Hi {Vorname}, {Code} is cancelled. You get {Betrag} back.']),
  m('voucher_expiring', 'Verkauf', 'Gutschein läuft bald ab', 'vor dem Ablauf', 'Käufer', { area: 'tandem', time: { value: 60, unit: 'Tage', before: 'vorher' } },
    ['Dein Gutschein {Code} läuft ab', 'Hallo {Vorname}, dein Gutschein gilt bis {Ablaufdatum}. Termin wählen: {Link}. Danach melde dich bitte bei uns.'], ['Your voucher {Code} expires', 'Hi {Vorname}, your voucher is valid until {Ablaufdatum}. Pick a date: {Link}. After that, please contact us.']),
  m('voucher_request', 'Verkauf', 'Anfrage zu einem abgelaufenen Gutschein', 'wenn ein Gast im Shop anfragt', 'Funktion', { area: 'tandem', toFn: F.MANIFEST_COORDINATOR },
    ['Anfrage zu {Code}', '{Name} möchte den abgelaufenen Gutschein {Code} einlösen: {Link}'], ['Request for {Code}', '{Name} would like to redeem the expired voucher {Code}: {Link}']),
  m('voucher_decision', 'Verkauf', 'Entscheidung zu einem abgelaufenen Gutschein', 'wenn der Verein entscheidet', 'Käufer', sale,
    ['Dein Gutschein {Code}', 'Hallo {Vorname}, zu deinem Gutschein {Code}: {Entscheidung}. Aufzahlung: {Betrag}. Termin wählen: {Link}'], ['Your voucher {Code}', 'Hi {Vorname}, about your voucher {Code}: {Entscheidung}. Extra payment: {Betrag}. Pick a date: {Link}']),
]

export const placeholders = ['{Vorname}', '{Name}', '{Datum}', '{Uhrzeit}', '{Code}', '{Betrag}', '{Link}', '{Kontakt}', '{Ablaufdatum}', '{AlterTermin}', '{Monat}', '{Kontostand}']
const SAMPLE: Record<string, string> = {
  Vorname: 'Anna', Name: 'Anna Berger', Datum: '22.11.2026', Uhrzeit: '10:30', Code: 'GS-1042', Betrag: '50,00 €', Link: 'club.example/x7k2', Kontakt: 'office@club.example', Ablaufdatum: '07.11.2029', AlterTermin: '15.11.2026',
  Position: '2', Monat: 'Oktober 2026', Kontostand: '− 42,00 €', Dokument: 'Medical', Flugzeug: 'OE-KFR', Entscheidung: 'einlösbar mit Aufzahlung',
}
export const filled = (t: string) => t.replace(/\{(\w+)\}/g, (x, k: string) => SAMPLE[k] ?? x)

/** What was sent, with the delivery state (invented). */
export interface SentMail { at: string; mailId: string; to: string; state: 'zugestellt' | 'unterwegs' | 'unzustellbar'; link?: string }
export const seedSent: SentMail[] = [
  { at: '07.11.2026 09:48', mailId: 'signed_agreement_customer', to: 'Markus Köhler', state: 'zugestellt', link: '/manifest/d-2026-11-07?tab=tandem' },
  { at: '07.11.2026 09:48', mailId: 'signed_agreement_internal', to: 'Hannes Pichler', state: 'zugestellt', link: '/manifest/d-2026-11-07?tab=tandem' },
  { at: '07.11.2026 09:00', mailId: 'afp_reminder', to: 'Bernd Huber', state: 'zugestellt', link: '/manifest/d-2026-11-07' },
  { at: '06.11.2026 18:12', mailId: 'doc_submitted', to: 'Bernd Huber', state: 'zugestellt', link: '/mitglieder/m5?tab=dokumente' },
  { at: '05.11.2026 14:20', mailId: 'voucher', to: 'Sonja Fuchs', state: 'zugestellt' },
  { at: '04.11.2026 08:00', mailId: 'booking_reminder', to: 'Markus Köhler', state: 'zugestellt' },
  { at: '31.10.2026 08:00', mailId: 'invite', to: 'Florian Maier', state: 'unzustellbar', link: '/mitglieder/m6' },
  { at: '02.11.2026 19:05', mailId: 'account_statement', to: 'Anna Berger', state: 'zugestellt', link: '/mitglieder/m1?tab=konto' },
]
