import { describe, expect, test } from 'vitest';
import { formatCompactUsd, formatUsd } from './money';

describe('formatUsd', () => {
  test('shows cents and thousands separators', () => {
    expect(formatUsd(123456)).toBe('$1,234.56');
  });

  test('shows zero with two decimals', () => {
    expect(formatUsd(0)).toBe('$0.00');
  });
});

describe('formatCompactUsd', () => {
  test('labels axis ticks without cents', () => {
    expect([0, 2500000, 5000000, 125000000].map(formatCompactUsd)).toEqual(['$0', '$25K', '$50K', '$1.3M']);
  });
});
