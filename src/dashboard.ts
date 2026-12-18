import type { Invoice } from './invoices';
import { formatUsd } from './money';
import { paidRevenueByMonth } from './revenue';
import { renderRevenue } from './revenueChart';

const STATUS_LABEL: Record<Invoice['status'], string> = {
  paid: 'Paid',
  open: 'Open',
  overdue: 'Overdue',
};

function cell(text: string, className?: string): HTMLTableCellElement {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function row(invoice: Invoice): HTMLTableRowElement {
  const tr = document.createElement('tr');
  tr.append(
    cell(invoice.number),
    cell(invoice.customer),
    cell(invoice.issuedOn),
    cell(invoice.paidOn ?? '-'),
    cell(formatUsd(invoice.amountCents), 'num'),
    cell(STATUS_LABEL[invoice.status], `status status-${invoice.status}`),
  );
  return tr;
}

export interface DashboardData {
  invoices: Invoice[];
  endMonth: string;
}

export function renderDashboard(root: HTMLElement, { invoices, endMonth }: DashboardData): void {
  const header = document.createElement('header');
  const title = document.createElement('h1');
  title.textContent = 'Harbor Ledger';
  const subtitle = document.createElement('p');
  subtitle.textContent = 'Invoices for a ship chandlery';
  header.append(title, subtitle);

  const headRow = document.createElement('tr');
  for (const label of ['Invoice', 'Customer', 'Issued', 'Paid', 'Amount', 'Status']) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    headRow.append(th);
  }
  const thead = document.createElement('thead');
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  tbody.append(...invoices.map(row));
  const table = document.createElement('table');
  table.append(thead, tbody);

  const main = document.createElement('main');
  const scroll = document.createElement('div');
  scroll.className = 'table-scroll';
  scroll.append(table);
  main.append(renderRevenue(paidRevenueByMonth(invoices, endMonth)), scroll);

  const footer = document.createElement('footer');
  footer.textContent =
    'All data in this dashboard is invented: the customers, invoices and amounts were generated from a fixed seed. Nothing here is a real customer, vessel or payment.';

  root.replaceChildren(header, main, footer);
}
