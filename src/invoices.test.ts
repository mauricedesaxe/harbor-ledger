import { describe, expect, test } from 'vitest';
import { InvoiceSchema } from './invoices';

const base = {
  number: 'CH-1001',
  customer: 'Ortega Tugs',
  issuedOn: '2025-03-04',
  amountCents: 125000,
};

describe('InvoiceSchema', () => {
  test('accepts a paid invoice that has a paid date', () => {
    const result = InvoiceSchema.safeParse({ ...base, status: 'paid', paidOn: '2025-03-20' });
    expect(result.success).toBe(true);
  });

  test('accepts an unpaid invoice that has no paid date', () => {
    const result = InvoiceSchema.safeParse({ ...base, status: 'overdue', paidOn: null });
    expect(result.success).toBe(true);
  });

  test('rejects a paid invoice without a paid date', () => {
    const result = InvoiceSchema.safeParse({ ...base, status: 'paid', paidOn: null });
    expect(result.success).toBe(false);
  });

  test('rejects an open invoice that carries a paid date', () => {
    const result = InvoiceSchema.safeParse({ ...base, status: 'open', paidOn: '2025-03-20' });
    expect(result.success).toBe(false);
  });
});
