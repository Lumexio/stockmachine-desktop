import { describe, it, expect } from 'vitest';
import { getPlanLimits, isPlanLimitReached } from '../src/utils/plan-limits';

describe('Plan Limits Utility', () => {
  it('should return correct limits for free plan', () => {
    const limits = getPlanLimits('free');
    expect(limits.products).toBe(100);
  });

  it('should return correct limits for pro plan', () => {
    const limits = getPlanLimits('pro');
    expect(limits.products).toBe(1000);
  });

  it('should return correct limits for max plan', () => {
    const limits = getPlanLimits('max');
    expect(limits.products).toBe(5000);
  });

  it('should default to free plan limits if unknown', () => {
    const limits = getPlanLimits('unknown');
    expect(limits.products).toBe(100);
  });

  it('should correctly block when product limit is reached', () => {
    expect(isPlanLimitReached('free', 99)).toBe(false);
    expect(isPlanLimitReached('free', 100)).toBe(true);
    expect(isPlanLimitReached('free', 101)).toBe(true);

    expect(isPlanLimitReached('pro', 999)).toBe(false);
    expect(isPlanLimitReached('pro', 1000)).toBe(true);

    expect(isPlanLimitReached('max', 4999)).toBe(false);
    expect(isPlanLimitReached('max', 5000)).toBe(true);
  });

  it('should never block non-products entities', () => {
    expect(isPlanLimitReached('free', 9999, 'categories')).toBe(false);
    expect(isPlanLimitReached('pro', 9999, 'racks')).toBe(false);
  });
});
