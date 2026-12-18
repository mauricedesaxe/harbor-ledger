import { describe, expect, test } from 'vitest';
import { generateInvoices, INVOICE_COUNT, SEED } from './seed';

describe('generateInvoices', () => {
  test('returns the same invoices for the same seed', () => {
    expect(generateInvoices(SEED)).toEqual(generateInvoices(SEED));
  });

  test('returns the configured number of invoices', () => {
    expect(generateInvoices()).toHaveLength(INVOICE_COUNT);
  });

  test('lists the newest issue date first', () => {
    const dates = generateInvoices().map((invoice) => invoice.issuedOn);
    expect(dates).toEqual(dates.toSorted((a, b) => b.localeCompare(a)));
  });

  test('gives every paid invoice a paid date no earlier than its issue date', () => {
    const paid = generateInvoices().filter((invoice) => invoice.status === 'paid');
    expect(paid.length).toBeGreaterThan(0);
    for (const invoice of paid) {
      expect(invoice.paidOn).not.toBeNull();
      expect((invoice.paidOn ?? '') >= invoice.issuedOn).toBe(true);
    }
  });
});
