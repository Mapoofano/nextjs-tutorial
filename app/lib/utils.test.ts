import {
  formatCurrency,
  formatDateToLocal,
  generatePagination,
  generateYAxis,
} from './utils';
import { Revenue } from './definitions';

describe('formatCurrency', () => {
  it('converts cents to a USD string', () => {
    expect(formatCurrency(123456)).toBe('$1,234.56');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('rounds to two decimals', () => {
    expect(formatCurrency(1)).toBe('$0.01');
    expect(formatCurrency(999)).toBe('$9.99');
  });

  it('formats negative amounts', () => {
    expect(formatCurrency(-5000)).toBe('-$50.00');
  });
});

describe('formatDateToLocal', () => {
  it('formats an ISO date with the default locale', () => {
    expect(formatDateToLocal('2023-11-14T00:00:00.000Z')).toBe('Nov 14, 2023');
  });

  it('formats a plain date string', () => {
    expect(formatDateToLocal('2022-01-05')).toBe('Jan 5, 2022');
  });

  it('honours the provided locale', () => {
    expect(formatDateToLocal('2023-11-14T00:00:00.000Z', 'en-GB')).toBe(
      '14 Nov 2023',
    );
  });
});

describe('generateYAxis', () => {
  const revenue = (amounts: number[]): Revenue[] =>
    amounts.map((amount, index) => ({
      month: `M${index}`,
      revenue: amount,
    }));

  it('rounds the top label up to the next thousand', () => {
    const { topLabel } = generateYAxis(revenue([1200, 3400, 2000]));
    expect(topLabel).toBe(4000);
  });

  it('returns labels in 1000 steps from the top down to zero', () => {
    const { yAxisLabels } = generateYAxis(revenue([2500]));
    expect(yAxisLabels).toEqual(['$3K', '$2K', '$1K', '$0K']);
  });

  it('keeps an exact thousand as the top label', () => {
    const { topLabel, yAxisLabels } = generateYAxis(revenue([1000]));
    expect(topLabel).toBe(1000);
    expect(yAxisLabels).toEqual(['$1K', '$0K']);
  });

  it('handles all-zero revenue', () => {
    expect(generateYAxis(revenue([0, 0]))).toEqual({
      topLabel: 0,
      yAxisLabels: ['$0K'],
    });
  });
});

describe('generatePagination', () => {
  it('lists every page when there are 7 or fewer', () => {
    expect(generatePagination(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(generatePagination(3, 1)).toEqual([1]);
    expect(generatePagination(1, 0)).toEqual([]);
  });

  it('shows a trailing ellipsis near the start', () => {
    expect(generatePagination(1, 10)).toEqual([1, 2, 3, '...', 9, 10]);
    expect(generatePagination(3, 10)).toEqual([1, 2, 3, '...', 9, 10]);
  });

  it('shows a leading ellipsis near the end', () => {
    expect(generatePagination(8, 10)).toEqual([1, 2, '...', 8, 9, 10]);
    expect(generatePagination(10, 10)).toEqual([1, 2, '...', 8, 9, 10]);
  });

  it('surrounds the current page with ellipses in the middle', () => {
    expect(generatePagination(5, 10)).toEqual([1, '...', 4, 5, 6, '...', 10]);
  });

  it('switches from the start range to the middle range at page 4', () => {
    expect(generatePagination(4, 10)).toEqual([1, '...', 3, 4, 5, '...', 10]);
  });
});
