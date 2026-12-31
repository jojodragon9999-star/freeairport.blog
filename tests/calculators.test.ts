import { describe, it, expect } from 'vitest';
import {
  calculateQuotaDays,
  calculateMonthlyUsage,
  calculateRealCost,
  compareAnnualVsMonthly,
  classifyFreeCondition,
  selectPlansByBudget,
  convertToDecimalGB,
} from '../src/lib/calculators/index';
import plansData from '../src/data/plans/plans.json';
import type { Plan } from '../src/lib/validation/schemas';

const plans = plansData as Plan[];

describe('FreeAirport Calculator Suite (Section 29-D Acceptance)', () => {
  it('calculates 10GB / 0.5GB = 20 days', () => {
    const res = calculateQuotaDays({ remainingQuota: 10, dailyUsage: 0.5 });
    expect(res.valid).toBe(true);
    expect(res.continuousDays).toBe(20);
    expect(res.fullDays).toBe(20);
    expect(res.effectiveFullDays).toBe(20);
  });

  it('calculates 60GB / 2GB = 30 days', () => {
    const res = calculateQuotaDays({ remainingQuota: 60, dailyUsage: 2 });
    expect(res.valid).toBe(true);
    expect(res.continuousDays).toBe(30);
    expect(res.fullDays).toBe(30);
  });

  it('caps days by remaining validity period E', () => {
    const res = calculateQuotaDays({ remainingQuota: 60, dailyUsage: 2, remainingValidDays: 14 });
    expect(res.valid).toBe(true);
    expect(res.fullDays).toBe(30);
    expect(res.effectiveFullDays).toBe(14);
    expect(res.cappedByExpiry).toBe(true);
  });

  it('handles zero quota, zero usage, negative values, NaN, and huge numbers', () => {
    expect(calculateQuotaDays({ remainingQuota: 0, dailyUsage: 1 }).effectiveFullDays).toBe(0);
    expect(calculateQuotaDays({ remainingQuota: 10, dailyUsage: 0 }).valid).toBe(false);
    expect(calculateQuotaDays({ remainingQuota: -5, dailyUsage: 1 }).valid).toBe(false);
    expect(calculateQuotaDays({ remainingQuota: Number.NaN, dailyUsage: 1 }).valid).toBe(false);
    expect(calculateQuotaDays({ remainingQuota: 1_000_000, dailyUsage: 2 }).fullDays).toBe(500_000);
  });

  it('calculates 96元 / 12 = 8元/月 for Kexinyun annual plan', () => {
    const res = calculateRealCost({
      actualPriceCny: 96,
      billingCycle: 'annual',
      coverageMonths: 12,
      monthlyQuotaGB: 60,
    });
    expect(res.valid).toBe(true);
    expect(res.monthlyAverageCny).toBe(8);
    expect(res.nominalCostPerGB).toBeCloseTo(8 / 60, 4);
  });

  it('calculates 25元 / 150GB ≈ 0.1667元/GB', () => {
    const res = calculateRealCost({
      actualPriceCny: 25,
      billingCycle: 'monthly',
      coverageMonths: 1,
      monthlyQuotaGB: 150,
    });
    expect(res.valid).toBe(true);
    expect(res.nominalCostPerGB).toBeCloseTo(0.1667, 4);
  });

  it('calculates 50元 / 50GB = 1元/GB for one-time plan and refuses monthly quota averaging', () => {
    const res = calculateRealCost({
      actualPriceCny: 50,
      billingCycle: 'one_time',
      totalQuotaGB: 50,
    });
    expect(res.valid).toBe(true);
    expect(res.monthlyAverageCny).toBeNull();
    expect(res.nominalCostPerGB).toBe(1);
  });

  it('handles monthly usage with multiplier and buffer', () => {
    const res = calculateMonthlyUsage({ dailyUsageGB: 2, activeDays: 30, multiplier: 1.5, bufferRatio: 0.2 });
    expect(res.valid).toBe(true);
    expect(res.baseNeedGB).toBe(60);
    expect(res.totalNeedGB).toBeCloseTo(108, 4);
  });

  it('distinguishes unequal quota in annual vs monthly comparator', () => {
    const res = compareAnnualVsMonthly({
      annualPriceCny: 96,
      annualMonthlyQuotaGB: 60,
      monthlyPriceCny: 25,
      monthlyQuotaGB: 150,
      earlyStopMonths: 3,
    });
    expect(res.valid).toBe(true);
    expect(res.isEquivalentQuota).toBe(false);
    expect(res.directAnnualSavingsCny).toBeNull();
    expect(res.earlyStopEffectiveMonthlyCny).toBe(32);
  });

  it('classifies free conditions accurately', () => {
    const paidTrial = classifyFreeCondition({
      isPaid: true,
      requiresPaymentMethod: true,
      isTimeLimited: true,
      hasQuotaLimit: true,
      autoRenews: false,
      requiresEligibility: false,
      hasClearSource: true,
    });
    expect(paidTrial.classification).toBe('付费试用');

    const unknown = classifyFreeCondition({
      isPaid: false,
      requiresPaymentMethod: false,
      isTimeLimited: false,
      hasQuotaLimit: false,
      autoRenews: false,
      requiresEligibility: false,
      hasClearSource: false,
    });
    expect(unknown.classification).toBe('信息不足');
  });

  it('does not auto-substitute paid plans when budget is 0 and no verified free plan exists', () => {
    const res = selectPlansByBudget(plans, {
      monthlyBudgetCny: 0,
      maxUpfrontCny: 0,
      neededMonthlyGB: 10,
      allowAnnual: true,
      allowOneTime: true,
    });
    expect(res.isZeroBudgetEmpty).toBe(true);
    expect(res.matchedPlans).toHaveLength(0);
  });

  it('matches Kexinyun annual plan when monthly budget >= 8 and upfront >= 96', () => {
    const res = selectPlansByBudget(plans, {
      monthlyBudgetCny: 10,
      maxUpfrontCny: 100,
      neededMonthlyGB: 50,
      allowAnnual: true,
      allowOneTime: false,
    });
    expect(res.matchedPlans.length).toBeGreaterThanOrEqual(1);
    expect(res.matchedPlans[0].plan.planId).toBe('kexinyun-annual-60g');
  });

  it('converts TB and GiB consistently', () => {
    expect(convertToDecimalGB(1.5, 'TB')).toBe(1500);
    expect(convertToDecimalGB(1, 'GiB')).toBeCloseTo(1.07374, 4);
  });
});
