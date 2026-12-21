import { describe, expect, test } from 'vitest';
import type { Invoice } from './invoices';
import { localMonth, paidRevenueByMonth } from './revenue';
import { generateInvoices, SEED } from './seed';

function invoice(overrides: Partial<Invoice>): Invoice {
  return {
    number: 'CH-1001',
    customer: 'Halcyon Charters',
    issuedOn: '2026-03-01',
    paidOn: '2026-03-20',
    amountCents: 100000,
    status: 'paid',
    ...overrides,
  };
}

const JAN_TO_DEC_2026 = [
  '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06',
  '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12',
];

describe('paidRevenueByMonth', () => {
  test('lists 12 months oldest first, ending with the end month, with 0 for empty months', () => {
    const result = paidRevenueByMonth([], '2026-12');
    expect(result.months.map((m) => m.month)).toEqual(JAN_TO_DEC_2026);
    expect(result.months.every((m) => m.cents === 0)).toBe(true);
    expect(result.totalCents).toBe(0);
  });

  test('counts a payment in its paid month, not its issue month (issue #2: by paid date)', () => {
    const crossYear = invoice({ number: 'CH-1022', issuedOn: '2025-12-27', paidOn: '2026-01-23', amountCents: 2613100 });
    const result = paidRevenueByMonth([crossYear], '2026-12');
    expect(result.months[0]).toEqual({ month: '2026-01', cents: 2613100 });
    expect(result.totalCents).toBe(2613100);
  });

  test('leaves out open and overdue invoices (issue #2: only paid invoices count)', () => {
    const unpaid = [
      invoice({ number: 'CH-1002', status: 'open', paidOn: null }),
      invoice({ number: 'CH-1003', status: 'overdue', paidOn: null }),
    ];
    expect(paidRevenueByMonth(unpaid, '2026-12').totalCents).toBe(0);
  });

  test('includes both edges of the window and nothing just outside it', () => {
    const invoices = [
      invoice({ number: 'CH-1004', paidOn: '2026-01-01', amountCents: 100 }),
      invoice({ number: 'CH-1005', paidOn: '2026-12-31', amountCents: 200 }),
      invoice({ number: 'CH-1006', paidOn: '2025-12-31', amountCents: 400 }),
      invoice({ number: 'CH-1007', paidOn: '2027-01-01', amountCents: 800 }),
    ];
    const result = paidRevenueByMonth(invoices, '2026-12');
    expect(result.months[0]?.cents).toBe(100);
    expect(result.months[11]?.cents).toBe(200);
    expect(result.totalCents).toBe(300);
  });

  test('a window that crosses a year runs December into January', () => {
    const result = paidRevenueByMonth([invoice({ paidOn: '2026-02-10', amountCents: 500 })], '2026-03');
    expect(result.months[0]?.month).toBe('2025-04');
    expect(result.months[9]?.month).toBe('2026-01');
    expect(result.months[10]).toEqual({ month: '2026-02', cents: 500 });
  });

  test('rejects a malformed end month', () => {
    expect(() => paidRevenueByMonth([], '2026-13')).toThrow();
  });

  test('matches the seeded dashboard for the window ending December 2026', () => {
    const result = paidRevenueByMonth(generateInvoices(SEED), '2026-12');
    expect(result.totalCents).toBe(17958500);
    expect(result.months.map((m) => m.cents / 100)).toEqual([
      26131, 7118, 28070, 0, 4726, 0, 7065, 21716, 40327, 14747, 25922, 3763,
    ]);
  });
});

describe('localMonth', () => {
  test('uses the date as the viewer reads it', () => {
    expect(localMonth(new Date(2026, 11, 18))).toBe('2026-12');
    expect(localMonth(new Date(2027, 0, 1))).toBe('2027-01');
  });
});

describe('paid revenue adds up (property over seeded invoices and end months)', () => {
  const MONTH_COUNT = 12;
  const seeds = [SEED, 1, 2, 3, 42, 777];
  const endMonths = Array.from({ length: 48 }, (_, i) => `${String(2025 + Math.floor(i / 12))}-${String((i % 12) + 1).padStart(2, '0')}`);

  // Independent oracle: month numbers are counted from the invoice's date parts, not from the code's string keys.
  const monthNumber = (isoMonth: string): number => {
    const [year = 0, month = 0] = isoMonth.split('-').map(Number);
    return year * 12 + month;
  };

  test.each(seeds)('seed %i: total is the sum of the months, and each in-window paid invoice counts once in its month', (seed) => {
    const invoices = generateInvoices(seed);
    for (const endMonth of endMonths) {
      const result = paidRevenueByMonth(invoices, endMonth);
      expect(result.months).toHaveLength(MONTH_COUNT);
      expect(result.totalCents).toBe(result.months.reduce((sum, m) => sum + m.cents, 0));
      const end = monthNumber(endMonth);
      const expected = Array.from({ length: MONTH_COUNT }, () => 0);
      for (const inv of invoices) {
        if (inv.status !== 'paid' || inv.paidOn === null) continue;
        const slot = monthNumber(inv.paidOn) - (end - MONTH_COUNT + 1);
        if (slot >= 0 && slot < MONTH_COUNT) expected[slot] = (expected[slot] ?? 0) + inv.amountCents;
      }
      expect(result.months.map((m) => m.cents)).toEqual(expected);
    }
  });
});
