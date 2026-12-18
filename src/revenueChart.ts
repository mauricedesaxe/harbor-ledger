import { formatCompactUsd, formatUsd } from './money';
import type { PaidRevenue } from './revenue';

const NICE_STEPS = [1, 2, 2.5, 5, 10];
const EMPTY_TOP_CENTS = 100000;
const TICK_FRACTIONS = [1, 0.5, 0];
const PERCENT = 100;

function niceTop(maxCents: number): number {
  if (maxCents <= 0) return EMPTY_TOP_CENTS;
  const magnitude = 10 ** Math.floor(Math.log10(maxCents));
  const step = NICE_STEPS.find((s) => s * magnitude >= maxCents) ?? 10;
  return step * magnitude;
}

function monthDate(month: string): Date {
  return new Date(`${month}-01T00:00:00Z`);
}

const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const narrowMonth = new Intl.DateTimeFormat('en-US', { month: 'narrow', timeZone: 'UTC' });
const longMonth = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortMonthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

interface ElOptions {
  className?: string;
  text?: string;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, { className, text }: ElOptions = {}): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderRevenue(revenue: PaidRevenue): HTMLElement {
  const first = revenue.months[0]?.month ?? '';
  const last = revenue.months.at(-1)?.month ?? '';
  const range = `${shortMonthYear.format(monthDate(first))} – ${shortMonthYear.format(monthDate(last))}`;

  const section = el('section', { className: 'revenue' });
  section.setAttribute('aria-labelledby', 'revenue-title');

  const tile = el('div', { className: 'revenue-total' });
  tile.append(el('h2', { className: 'revenue-label', text: 'Paid in the last 12 months' }), el('p', { className: 'revenue-value', text: formatUsd(revenue.totalCents) }), el('p', { className: 'revenue-range', text: range }));

  const figure = el('figure', { className: 'revenue-chart' });
  const caption = el('figcaption');
  const title = el('span', { className: 'revenue-chart-title', text: 'Paid revenue by month' });
  title.id = 'revenue-title';
  const readout = el('span', { className: 'revenue-readout' });
  readout.setAttribute('aria-live', 'polite');
  caption.append(title, readout);

  const top = niceTop(Math.max(...revenue.months.map((m) => m.cents)));
  const plot = el('div', { className: 'plot' });
  const axis = el('div', { className: 'y-axis' });
  axis.setAttribute('aria-hidden', 'true');
  for (const fraction of TICK_FRACTIONS) {
    const tick = el('div', { className: 'tick' });
    tick.style.setProperty('--at', `${String(fraction * PERCENT)}%`);
    tick.append(el('span', { className: 'tick-label', text: formatCompactUsd(top * fraction) }));
    axis.append(tick);
  }
  const bars = el('ol', { className: 'bars' });
  const show = (month: string, cents: number): void => {
    readout.textContent = `${longMonth.format(monthDate(month))}: ${formatUsd(cents)}`;
  };
  for (const { month, cents } of revenue.months) {
    const item = el('li', { className: cents === 0 ? 'col zero' : 'col' });
    item.tabIndex = 0;
    item.setAttribute('aria-label', `${longMonth.format(monthDate(month))}: ${formatUsd(cents)}`);
    const bar = el('span', { className: 'bar' });
    bar.style.setProperty('--h', `${String((cents / top) * PERCENT)}%`);
    const label = el('span', { className: 'month' });
    label.setAttribute('aria-hidden', 'true');
    label.append(el('span', { className: 'm-short', text: shortMonth.format(monthDate(month)) }), el('span', { className: 'm-narrow', text: narrowMonth.format(monthDate(month)) }));
    if (cents === 0) {
      const zero = el('span', { className: 'zero-label', text: '$0' });
      zero.setAttribute('aria-hidden', 'true');
      item.append(zero);
    }
    item.append(bar, label);
    for (const type of ['pointerenter', 'focus', 'click']) item.addEventListener(type, () => { show(month, cents); });
    bars.append(item);
  }
  plot.append(axis, bars);

  const details = el('details', { className: 'revenue-table' });
  details.append(el('summary', { text: 'Show as table' }));
  const table = el('table');
  const head = el('tr');
  for (const label of ['Month', 'Paid revenue']) {
    const th = el('th', { className: label === 'Paid revenue' ? 'num' : undefined, text: label });
    th.scope = 'col';
    head.append(th);
  }
  const thead = el('thead');
  thead.append(head);
  const tbody = el('tbody');
  for (const { month, cents } of revenue.months) {
    const tr = el('tr');
    tr.append(el('td', { text: shortMonthYear.format(monthDate(month)) }), el('td', { className: 'num', text: formatUsd(cents) }));
    tbody.append(tr);
  }
  table.append(thead, tbody);
  details.append(table);

  figure.append(caption, plot, details);
  const latest = revenue.months.at(-1);
  if (latest) show(latest.month, latest.cents);
  section.append(tile, figure);
  return section;
}
