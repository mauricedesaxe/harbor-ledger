import { InvoicesSchema, type Invoice } from './invoices';
import { createRandom } from './random';

export const SEED = 20250101;

export const INVOICE_COUNT = 72;

const CUSTOMERS = [
  'Halcyon Charters',
  'Brass Lantern Yachts',
  'Northwind Fisheries',
  'Mistral Ferries',
  'Saltmarsh Sailing Club',
  'Ortega Tugs',
  'Gull Point Marina',
  'Cormorant Shipping',
  'Lodestar Expeditions',
  'Pelican Bay Dive Co',
];

const FIRST_ISSUE_DATE = '2025-01-02';
const ISSUE_WINDOW_DAYS = 700;
const MIN_AMOUNT_CENTS = 25000;
const AMOUNT_SPREAD_CENTS = 1775000;
const AMOUNT_STEP_CENTS = 100;
const PAID_SHARE = 0.6;
const OVERDUE_SHARE_OF_UNPAID = 0.5;
const MIN_DAYS_TO_PAY = 5;
const PAY_WINDOW_DAYS = 40;
const FIRST_INVOICE_NUMBER = 1001;
const ISO_DATE_LENGTH = 10;

function pick<T>(items: readonly T[], roll: number): T {
  const item = items[Math.floor(roll * items.length)];
  if (item === undefined) throw new Error('pick needs a non-empty list');
  return item;
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

function statusFor(isPaid: boolean, isOverdue: boolean): Invoice['status'] {
  if (isPaid) return 'paid';
  return isOverdue ? 'overdue' : 'open';
}

/** Invented invoices, generated from SEED and checked against the schema before anyone reads them. */
export function generateInvoices(seed: number = SEED, count: number = INVOICE_COUNT): Invoice[] {
  const random = createRandom(seed);
  const invoices = Array.from({ length: count }, (_, index): Invoice => {
    const customer = pick(CUSTOMERS, random());
    const issuedOn = addDays(FIRST_ISSUE_DATE, Math.floor(random() * ISSUE_WINDOW_DAYS));
    const rawCents = MIN_AMOUNT_CENTS + Math.floor(random() * AMOUNT_SPREAD_CENTS);
    const amountCents = Math.round(rawCents / AMOUNT_STEP_CENTS) * AMOUNT_STEP_CENTS;
    const isPaid = random() < PAID_SHARE;
    const isOverdue = random() < OVERDUE_SHARE_OF_UNPAID;
    const paidOn = isPaid ? addDays(issuedOn, MIN_DAYS_TO_PAY + Math.floor(random() * PAY_WINDOW_DAYS)) : null;
    return {
      number: `CH-${String(FIRST_INVOICE_NUMBER + index)}`,
      customer,
      issuedOn,
      paidOn,
      amountCents,
      status: statusFor(isPaid, isOverdue),
    };
  });
  return InvoicesSchema.parse(invoices).toSorted((a, b) => b.issuedOn.localeCompare(a.issuedOn));
}
