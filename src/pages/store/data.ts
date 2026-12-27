// THROWAWAY mock data for the shop (CMS texts, voucher/ticket types, PDF templates).

export type Lang = 'de' | 'en'

export interface Field { key: string; label: string; de: string; en: string; multiline?: boolean }
export interface Block { id: string; title: string; kind: 'hero' | 'card' | 'info' | 'legal' | 'footer'; fields: Field[]; alsoIn?: string[] }
export interface ShopPage { id: string; label: string; path: string; blocks: Block[] }

export const shopPages: ShopPage[] = [
  {
    id: 'home', label: 'Startseite', path: '/',
    blocks: [
      { id: 'home-hero', title: 'Kopfbereich', kind: 'hero', fields: [
        { key: 't', label: 'Titel', de: 'Tandemsprung über den Alpen', en: 'Tandem skydive over the Alps' },
        { key: 's', label: 'Untertitel', de: 'Erlebe den freien Fall mit erfahrenen Tandem-Mastern.', en: 'Experience freefall with experienced tandem masters.', multiline: true } ] },
      { id: 'home-voucher', title: 'Karte „Gutschein“', kind: 'card', fields: [
        { key: 't', label: 'Titel', de: 'Gutschein verschenken', en: 'Give a voucher' },
        { key: 'd', label: 'Beschreibung', de: 'Ein Geschenk, das man nie vergisst. 12 Monate gültig.', en: 'A gift nobody forgets. Valid for 12 months.', multiline: true } ] },
      { id: 'home-booking', title: 'Karte „Termin buchen“', kind: 'card', fields: [
        { key: 't', label: 'Titel', de: 'Direkt buchen', en: 'Book directly' },
        { key: 'd', label: 'Beschreibung', de: 'Wähle deinen Sprungtag und zahle online.', en: 'Choose your jump day and pay online.', multiline: true } ] },
      { id: 'home-redeem', title: 'Karte „Gutschein einlösen“', kind: 'card', fields: [
        { key: 't', label: 'Titel', de: 'Gutschein einlösen', en: 'Redeem a voucher' },
        { key: 'd', label: 'Beschreibung', de: 'Du hast einen Code? Such dir hier deinen Termin aus.', en: 'Got a code? Pick your date here.', multiline: true } ] },
      { id: 'home-footer', title: 'Fußzeile', kind: 'footer', fields: [
        { key: 'f', label: 'Text', de: 'Skydive Club Beispiel · Flugplatz 1 · 1234 Beispiel', en: 'Skydive Club Beispiel · Airfield 1 · 1234 Beispiel' } ] },
    ],
  },
  {
    id: 'vouchers', label: 'Gutscheine', path: '/vouchers',
    blocks: [
      { id: 'v-hero', title: 'Seitenkopf', kind: 'hero', fields: [
        { key: 't', label: 'Titel', de: 'Gutschein kaufen', en: 'Buy a voucher' },
        { key: 's', label: 'Untertitel', de: 'Wähle das passende Paket.', en: 'Choose the right package.' } ] },
      { id: 'v-info', title: 'Infobereich unter den Produkten', kind: 'info', fields: [
        { key: 't', label: 'Überschrift', de: 'So funktioniert’s', en: 'How it works' },
        { key: 'b', label: 'Text', de: 'Du erhältst den Gutschein sofort per E-Mail als PDF. Den Termin suchst du dir später aus.', en: 'You receive the voucher as a PDF by email right away. You choose the date later.', multiline: true } ],
        alsoIn: ['Mail „Gutschein-Kauf“'] },
    ],
  },
  {
    id: 'bookings', label: 'Termin buchen', path: '/bookings',
    blocks: [
      { id: 'b-hero', title: 'Seitenkopf', kind: 'hero', fields: [
        { key: 't', label: 'Titel', de: 'Tandemsprung buchen', en: 'Book a tandem jump' },
        { key: 's', label: 'Untertitel', de: 'Freie Sprungtage und Preise.', en: 'Available jump days and prices.' } ] },
      { id: 'b-info', title: 'Infobereich', kind: 'info', fields: [
        { key: 't', label: 'Überschrift', de: 'Gut zu wissen', en: 'Good to know' },
        { key: 'b', label: 'Text', de: 'Bei Schlechtwetter bieten wir kostenlos einen neuen Termin an.', en: 'In bad weather we offer a free new date.', multiline: true } ] },
    ],
  },
  {
    id: 'checkout', label: 'Bezahlen', path: '/checkout',
    blocks: [
      { id: 'c-terms', title: 'AGB', kind: 'legal', fields: [
        { key: 't', label: 'Überschrift', de: 'Allgemeine Geschäftsbedingungen', en: 'Terms & Conditions' },
        { key: 'b', label: 'Text', de: 'Es gelten die AGB des Skydive Club Beispiel …', en: 'The terms of Skydive Club Beispiel apply …', multiline: true } ],
        alsoIn: ['Gutschein-PDF', 'Ticket-PDF'] },
      { id: 'c-cancel', title: 'Stornobedingungen', kind: 'legal', fields: [
        { key: 't', label: 'Überschrift', de: 'Stornierung', en: 'Cancellation' },
        { key: 'b', label: 'Text', de: 'Kostenlose Stornierung bis 14 Tage vor dem Termin …', en: 'Free cancellation up to 14 days before the date …', multiline: true } ],
        alsoIn: ['Ticket-PDF', 'Mail „Ticket-Kauf“'] },
    ],
  },
  {
    id: 'success', label: 'Danke-Seite', path: '/success',
    blocks: [
      { id: 's-hero', title: 'Bestätigung', kind: 'hero', fields: [
        { key: 't', label: 'Titel', de: 'Danke für deine Bestellung!', en: 'Thank you for your order!' },
        { key: 's', label: 'Text', de: 'Wir haben dir eine E-Mail geschickt. Schau auch im Spam-Ordner nach.', en: 'We sent you an email. Please also check your spam folder.', multiline: true } ] },
    ],
  },
]

// ---------- Products & PDF templates ----------
export interface PdfTemplate { id: string; name: string; type: 'Gutschein' | 'Ticket'; active: boolean }
export const pdfTemplates: PdfTemplate[] = [
  { id: 't1', name: 'Gutschein Standard', type: 'Gutschein', active: true },
  { id: 't2', name: 'Gutschein Weihnachten', type: 'Gutschein', active: true },
  { id: 't3', name: 'Ticket Standard', type: 'Ticket', active: true },
]

export const requirements = [
  { id: 'r1', text: 'Ich bin mindestens 16 Jahre alt.', required: true, active: true },
  { id: 'r2', text: 'Ich wiege weniger als 100 kg.', required: true, active: true },
  { id: 'r3', text: 'Ich möchte Neuigkeiten des Clubs erhalten.', required: false, active: true },
]
