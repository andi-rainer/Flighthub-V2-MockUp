/** The personal one-time link of a new member to set the password and the profile. A member without an entry is active. */
export interface Invite { /** ISO */ sentAt: string; expires: string; via: 'mail' | 'link'; by: string; revoked?: boolean }
export const INVITE_DAYS = 7
export type InviteState = 'eingeladen' | 'abgelaufen' | 'widerrufen'
export const inviteState = (i: Invite, todayIso: string): InviteState => (i.revoked ? 'widerrufen' : i.expires < todayIso ? 'abgelaufen' : 'eingeladen')
export const INVITE_TONE = { eingeladen: 'info', abgelaufen: 'bad', widerrufen: 'neutral' } as const
export const inviteLink = (memberId: string, i: Invite) => `${location.origin}${import.meta.env.BASE_URL}#/einladung/${memberId}-${i.sentAt.replaceAll('-', '')}`
export function newInvite(via: Invite['via'], by: string, todayIso: string): Invite {
  const d = new Date(`${todayIso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + INVITE_DAYS)
  return { sentAt: todayIso, expires: d.toISOString().slice(0, 10), via, by }
}
export const seedInvites: Record<string, Invite> = {
  m6: { sentAt: '2026-10-31', expires: '2026-11-07', via: 'mail', by: 'Eva Steiner' },
  m9: { sentAt: '2026-10-20', expires: '2026-10-27', via: 'link', by: 'Hannes Pichler' },
}
