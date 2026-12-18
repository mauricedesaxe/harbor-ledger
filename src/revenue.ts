import { z } from 'zod';
import type { Invoice } from './invoices';

export const WINDOW_MONTHS = 12;

const MONTHS_PER_YEAR = 12;
const MONTH_KEY_LENGTH = 7;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONTH_NUMBER_WIDTH = 2;
const FIRST_MONTH = 1;

export const MonthSchema = z.string().regex(MONTH_PATTERN);

export interface MonthRevenue {
  month: string;
  cents: number;
}

export interface PaidRevenue {
  months: MonthRevenue[];
  totalCents: number;
}

export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = MonthSchema.parse(month).split('-').map(Number);
  const index = (year ?? 0) * MONTHS_PER_YEAR + (monthNumber ?? FIRST_MONTH) - FIRST_MONTH + delta;
  const newYear = Math.floor(index / MONTHS_PER_YEAR);
  const newMonth = index - newYear * MONTHS_PER_YEAR + FIRST_MONTH;
  return `${String(newYear)}-${String(newMonth).padStart(MONTH_NUMBER_WIDTH, '0')}`;
}

export function localMonth(date: Date): string {
  return `${String(date.getFullYear())}-${String(date.getMonth() + FIRST_MONTH).padStart(MONTH_NUMBER_WIDTH, '0')}`;
}

interface WindowOptions {
  count?: number;
}

export function paidRevenueByMonth(invoices: readonly Invoice[], endMonth: string, { count = WINDOW_MONTHS }: WindowOptions = {}): PaidRevenue {
  const months = Array.from({ length: count }, (_, i) => shiftMonth(endMonth, i - count + 1));
  const totals = new Map(months.map((month) => [month, 0]));
  for (const invoice of invoices) {
    if (invoice.status !== 'paid' || invoice.paidOn === null) continue;
    const month = invoice.paidOn.slice(0, MONTH_KEY_LENGTH);
    const current = totals.get(month);
    if (current !== undefined) totals.set(month, current + invoice.amountCents);
  }
  const rows = months.map((month) => ({ month, cents: totals.get(month) ?? 0 }));
  return { months: rows, totalCents: rows.reduce((sum, row) => sum + row.cents, 0) };
}
