import { describe, expect, test } from 'vitest';
import { formatUsd } from './money';

describe('formatUsd', () => {
  test('shows cents and thousands separators', () => {
    expect(formatUsd(123456)).toBe('$1,234.56');
  });

  test('shows zero with two decimals', () => {
    expect(formatUsd(0)).toBe('$0.00');
  });
});
