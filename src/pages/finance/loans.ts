/** A running loan of the club (bank or another lender). What is still owed is a debt in the Vermögensübersicht. */
export interface LoanPayment { /** ISO */ date: string; principal: number; interest: number; lineId: string }
export interface Loan {
  id: string; lender: string; purpose: string; amount: number; /** Percent per year. */ rate: number; instalment: number
  /** ISO */ from: string; to: string
  /** Where the interest is a cost. */ costCenterId: string
  /** The contract as a file. */ file?: string
  /** Paid back before this prototype starts. */ paidBefore: number; paid: LoanPayment[]
}
export const loanRest = (l: Loan) => Math.round((l.amount - l.paidBefore - l.paid.reduce((n, p) => n + p.principal, 0)) * 100) / 100
/** The interest of the next month on what is still owed. */
export const monthInterest = (l: Loan) => Math.round(((loanRest(l) * l.rate) / 100 / 12) * 100) / 100

export const seedLoans: Loan[] = [
  { id: 'loan-motor', lender: 'Hausbank', purpose: 'Motor OE-DZA', amount: 24_000, rate: 4.2, instalment: 412.5, from: '2023-04-01', to: '2028-09-30', costCenterId: 'cc-oedza', file: 'Kreditvertrag-Motor-OE-DZA.pdf', paidBefore: 14_850, paid: [] },
]
