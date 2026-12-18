import { z } from 'zod';

const INVOICE_NUMBER = /^CH-\d{4}$/;

export const InvoiceSchema = z
  .object({
    number: z.string().regex(INVOICE_NUMBER),
    customer: z.string().min(1),
    issuedOn: z.iso.date(),
    paidOn: z.iso.date().nullable(),
    amountCents: z.number().int().positive(),
    status: z.enum(['paid', 'open', 'overdue']),
  })
  .refine((invoice) => (invoice.status === 'paid') === (invoice.paidOn !== null), {
    message: 'A paid invoice has a paid date, and only a paid invoice does',
  });

export const InvoicesSchema = z.array(InvoiceSchema);

export type Invoice = z.infer<typeof InvoiceSchema>;
