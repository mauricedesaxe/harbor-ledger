const CENTS_PER_DOLLAR = 100;

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatUsd(cents: number): string {
  return usd.format(cents / CENTS_PER_DOLLAR);
}

const compactUsd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Short axis label such as $25K; the chart axis has no room for cents. */
export function formatCompactUsd(cents: number): string {
  return compactUsd.format(cents / CENTS_PER_DOLLAR);
}
