import { members } from '../../data'
import { useApp } from '../../state'
import type { Ticket, Voucher } from './data'

/** What one tandem costs the club beyond what is paid anyway: the flight share, the tandem master, the packing. */
export interface TandemCost { flight: number; master: number; packing: number }
export const DEFAULT_TANDEM_COST: TandemCost = { flight: 68, master: 45, packing: 12 }
export const costPerTandem = (c: TandemCost) => c.flight + c.master + c.packing

/** The club still owes the jump: sold and paid, not flown, not given back, not written off. An expired voucher still counts. */
export const owesTicket = (t: Ticket) => t.paid && t.status === 'booked'
export const owesVoucher = (v: Voucher) => v.paid && v.status !== 'redeemed' && v.status !== 'redeemed_noshow' && v.status !== 'cancelled' && v.status !== 'written_off'

/**
 * How much money has to be there. `liability`: what the open tickets and vouchers were sold for. `reserve`: what it costs to fly them all.
 * `free`: money accounts less the credit of the members less the reserve.
 */
export function useReserve() {
  const { tickets, vouchers, ledger, tandemCost } = useApp()
  const open = tickets.filter(owesTicket).length + vouchers.filter(owesVoucher).length
  const liability = tickets.filter(owesTicket).reduce((n, t) => n + t.price, 0) + vouchers.filter(owesVoucher).reduce((n, v) => n + v.price + (v.topUp ?? 0), 0)
  const reserve = open * costPerTandem(tandemCost)
  const money = ledger.accounts.filter((a) => !a.archived).reduce((n, a) => n + ledger.balanceOf(a.id), 0)
  const credit = members.reduce((n, m) => n + Math.max(0, ledger.balances[m.id] ?? 0), 0)
  return { open, liability, reserve, perTandem: costPerTandem(tandemCost), money, credit, free: money - credit - reserve }
}
