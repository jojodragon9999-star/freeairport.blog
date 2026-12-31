import type { Brand, Plan } from '../validation/schemas';

export type DataUnit = 'GB' | 'GiB' | 'TB' | 'TiB';

/**
 * 统一处理 GB/GiB 与 TB/TiB 换算至 GB（十进制基准 1TB = 1000GB, 1GiB = 1.073741824GB, 1TiB = 1099.511627776GB）
 * 若资料未明确换算标准，调用方应保留原始单位并向用户展示本换算假设。
 */
export function convertToDecimalGB(value: number, unit: DataUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  switch (unit) {
    case 'GB':
      return value;
    case 'GiB':
      return value * 1.073741824;
    case 'TB':
      return value * 1000;
    case 'TiB':
      return value * 1099.511627776;
  }
}

export interface QuotaDaysInput {
  remainingQuota: number;
  dailyUsage: number;
  remainingValidDays?: number | null;
  quotaUnit?: DataUnit;
  dailyUnit?: DataUnit;
}

export interface QuotaDaysResult {
  valid: boolean;
  error?: string;
  continuousDays: number | null;
  fullDays: number | null;
  effectiveFullDays: number | null;
  cappedByExpiry: boolean;
  assumptionNote: string;
}

/** 工具 01｜FreeAirport 免费额度计算器 */
export function calculateQuotaDays(input: QuotaDaysInput): QuotaDaysResult {
  const { remainingQuota, dailyUsage, remainingValidDays = null, quotaUnit = 'GB', dailyUnit = 'GB' } = input;
  const assumptionNote =
    quotaUnit === dailyUnit
      ? `按统一单位 ${quotaUnit} 计算（未额外进行十进制/二进制跨制换算）。`
      : `已将 ${quotaUnit} 与 ${dailyUnit} 统一折算为十进制 GB（1TB=1000GB，1GiB≈1.0737GB）。`;

  if (!Number.isFinite(remainingQuota) || !Number.isFinite(dailyUsage)) {
    return {
      valid: false,
      error: '请输入有效的数字（不支持空值或非数字输入）。',
      continuousDays: null,
      fullDays: null,
      effectiveFullDays: null,
      cappedByExpiry: false,
      assumptionNote,
    };
  }
  if (remainingQuota < 0 || dailyUsage < 0) {
    return {
      valid: false,
      error: '剩余额度与日均流量均不能为负数。',
      continuousDays: null,
      fullDays: null,
      effectiveFullDays: null,
      cappedByExpiry: false,
      assumptionNote,
    };
  }
  if (remainingValidDays !== null && (!Number.isFinite(remainingValidDays) || remainingValidDays < 0)) {
    return {
      valid: false,
      error: '剩余有效天数必须为空或非负数字。',
      continuousDays: null,
      fullDays: null,
      effectiveFullDays: null,
      cappedByExpiry: false,
      assumptionNote,
    };
  }
  if (remainingQuota === 0) {
    return {
      valid: true,
      continuousDays: 0,
      fullDays: 0,
      effectiveFullDays: 0,
      cappedByExpiry: false,
      assumptionNote,
    };
  }
  if (dailyUsage === 0) {
    return {
      valid: false,
      error: '日均流量为 0 时无法根据零用量估算可用天数，请输入大于 0 的日均消耗。',
      continuousDays: null,
      fullDays: null,
      effectiveFullDays: null,
      cappedByExpiry: false,
      assumptionNote,
    };
  }

  const qGB = quotaUnit === dailyUnit ? remainingQuota : convertToDecimalGB(remainingQuota, quotaUnit);
  const dGB = quotaUnit === dailyUnit ? dailyUsage : convertToDecimalGB(dailyUsage, dailyUnit);

  const continuousDays = qGB / dGB;
  const fullDays = Math.floor(continuousDays);
  const hasExpiry = remainingValidDays !== null;
  const effectiveFullDays = hasExpiry ? Math.min(fullDays, Math.floor(remainingValidDays)) : fullDays;
  const cappedByExpiry = hasExpiry && Math.floor(remainingValidDays) < fullDays;

  return {
    valid: true,
    continuousDays,
    fullDays,
    effectiveFullDays,
    cappedByExpiry,
    assumptionNote,
  };
}

export interface MonthlyUsageInput {
  dailyUsageGB: number;
  activeDays: number;
  multiplier?: number;
  bufferRatio?: number;
}

export interface MonthlyUsageResult {
  valid: boolean;
  error?: string;
  baseNeedGB: number | null;
  totalNeedGB: number | null;
}

/** 工具 02｜月度流量预算器 */
export function calculateMonthlyUsage(input: MonthlyUsageInput): MonthlyUsageResult {
  const { dailyUsageGB, activeDays, multiplier = 1, bufferRatio = 0 } = input;
  if (
    !Number.isFinite(dailyUsageGB) ||
    !Number.isFinite(activeDays) ||
    !Number.isFinite(multiplier) ||
    !Number.isFinite(bufferRatio)
  ) {
    return { valid: false, error: '所有输入项必须为有效数字。', baseNeedGB: null, totalNeedGB: null };
  }
  if (dailyUsageGB < 0 || activeDays < 0 || multiplier <= 0 || bufferRatio < 0) {
    return {
      valid: false,
      error: '日均用量、使用天数与预留比例不可为负，节点倍率必须大于 0。',
      baseNeedGB: null,
      totalNeedGB: null,
    };
  }
  const baseNeedGB = dailyUsageGB * activeDays;
  const totalNeedGB = baseNeedGB * multiplier * (1 + bufferRatio);
  return { valid: true, baseNeedGB, totalNeedGB };
}

export interface RealCostInput {
  actualPriceCny: number;
  billingCycle: 'monthly' | 'annual' | 'one_time';
  coverageMonths?: number | null;
  monthlyQuotaGB?: number | null;
  totalQuotaGB?: number | null;
  actualUsedGB?: number | null;
}

export interface RealCostResult {
  valid: boolean;
  error?: string;
  monthlyAverageCny: number | null;
  nominalCostPerGB: number | null;
  actualCostPerGB: number | null;
  warningNote?: string;
}

/** 工具 03｜订阅真实成本计算器 */
export function calculateRealCost(input: RealCostInput): RealCostResult {
  const {
    actualPriceCny,
    billingCycle,
    coverageMonths = billingCycle === 'annual' ? 12 : billingCycle === 'monthly' ? 1 : null,
    monthlyQuotaGB = null,
    totalQuotaGB = null,
    actualUsedGB = null,
  } = input;

  if (!Number.isFinite(actualPriceCny) || actualPriceCny < 0) {
    return {
      valid: false,
      error: '实际支付金额必须为非负数字。',
      monthlyAverageCny: null,
      nominalCostPerGB: null,
      actualCostPerGB: null,
    };
  }

  if (billingCycle === 'one_time') {
    if (!totalQuotaGB || !Number.isFinite(totalQuotaGB) || totalQuotaGB <= 0) {
      return {
        valid: false,
        error: '一次性流量包必须提供大于 0 的总流量额度。',
        monthlyAverageCny: null,
        nominalCostPerGB: null,
        actualCostPerGB: null,
      };
    }
    const nominalCostPerGB = actualPriceCny / totalQuotaGB;
    const actualCostPerGB =
      actualUsedGB !== null && Number.isFinite(actualUsedGB) && actualUsedGB > 0
        ? actualPriceCny / actualUsedGB
        : null;
    return {
      valid: true,
      monthlyAverageCny: null,
      nominalCostPerGB,
      actualCostPerGB,
      warningNote: '一次性流量包不按月刷新，不可折算为“每月固定流量”。',
    };
  }

  if (!coverageMonths || !Number.isFinite(coverageMonths) || coverageMonths <= 0) {
    return {
      valid: false,
      error: '周期订阅必须提供大于 0 的覆盖月份。',
      monthlyAverageCny: null,
      nominalCostPerGB: null,
      actualCostPerGB: null,
    };
  }

  const monthlyAverageCny = actualPriceCny / coverageMonths;
  const nominalCostPerGB =
    monthlyQuotaGB !== null && Number.isFinite(monthlyQuotaGB) && monthlyQuotaGB > 0
      ? monthlyAverageCny / monthlyQuotaGB
      : null;

  const actualCostPerGB =
    actualUsedGB !== null && Number.isFinite(actualUsedGB) && actualUsedGB > 0
      ? actualPriceCny / actualUsedGB
      : null;

  return {
    valid: true,
    monthlyAverageCny,
    nominalCostPerGB,
    actualCostPerGB,
    warningNote:
      actualUsedGB === 0 ? '实际使用量为 0 时不计算实际单位流量成本。' : undefined,
  };
}

export interface AnnualVsMonthlyInput {
  annualPriceCny: number;
  annualMonthlyQuotaGB: number;
  monthlyPriceCny: number;
  monthlyQuotaGB: number;
  earlyStopMonths: number;
}

export interface AnnualVsMonthlyResult {
  valid: boolean;
  error?: string;
  annualMonthlyAvg: number;
  isEquivalentQuota: boolean;
  directAnnualSavingsCny: number | null;
  earlyStopEffectiveMonthlyCny: number;
  breakEvenMonths: number;
  comparisonNote: string;
}

/** 工具 04｜年付与月付比较器 */
export function compareAnnualVsMonthly(input: AnnualVsMonthlyInput): AnnualVsMonthlyResult {
  const { annualPriceCny, annualMonthlyQuotaGB, monthlyPriceCny, monthlyQuotaGB, earlyStopMonths } = input;
  if (
    annualPriceCny <= 0 ||
    monthlyPriceCny <= 0 ||
    annualMonthlyQuotaGB <= 0 ||
    monthlyQuotaGB <= 0 ||
    earlyStopMonths < 1 ||
    earlyStopMonths > 12
  ) {
    return {
      valid: false,
      error: '价格与流量需大于 0，提前停用月份需在 1 至 12 之间。',
      annualMonthlyAvg: 0,
      isEquivalentQuota: false,
      directAnnualSavingsCny: null,
      earlyStopEffectiveMonthlyCny: 0,
      breakEvenMonths: 0,
      comparisonNote: '',
    };
  }

  const annualMonthlyAvg = annualPriceCny / 12;
  const isEquivalentQuota = Math.abs(annualMonthlyQuotaGB - monthlyQuotaGB) < 0.001;
  const directAnnualSavingsCny = isEquivalentQuota ? monthlyPriceCny * 12 - annualPriceCny : null;
  const earlyStopEffectiveMonthlyCny = annualPriceCny / earlyStopMonths;
  const breakEvenMonths = annualPriceCny / monthlyPriceCny;

  const comparisonNote = isEquivalentQuota
    ? `两方案月流量相同（${monthlyQuotaGB}GB/月），满 12 个月可直接比较节省金额；但需一次性预付 ${annualPriceCny} 元。`
    : `两方案月流量不等（年付 ${annualMonthlyQuotaGB}GB/月 vs 月付 ${monthlyQuotaGB}GB/月），属于不等价套餐，禁止宣称为直接折扣。`;

  return {
    valid: true,
    annualMonthlyAvg,
    isEquivalentQuota,
    directAnnualSavingsCny,
    earlyStopEffectiveMonthlyCny,
    breakEvenMonths,
    comparisonNote,
  };
}

export interface FreeConditionCheckInput {
  isPaid: boolean;
  requiresPaymentMethod: boolean;
  isTimeLimited: boolean;
  hasQuotaLimit: boolean;
  autoRenews: boolean;
  requiresEligibility: boolean;
  hasClearSource: boolean;
}

export interface FreeConditionCheckResult {
  classification: '长期免费计划' | '周期免费额度' | '限时试用' | '资格优惠' | '付费试用' | '信息不足';
  reasons: string[];
  riskFlags: string[];
}

/** 工具 06｜免费条件检查器 */
export function classifyFreeCondition(input: FreeConditionCheckInput): FreeConditionCheckResult {
  const reasons: string[] = [];
  const riskFlags: string[] = [];

  if (!input.hasClearSource) {
    reasons.push('缺少明确官方条款或可验证来源，按本站规范归类为“信息不足”。');
    riskFlags.push('来源未核实，不得标注为永久免费或零风险。');
    return { classification: '信息不足', reasons, riskFlags };
  }

  if (input.isPaid) {
    reasons.push('存在直接收费门槛，归类为“付费试用”而非免费服务。');
    if (input.autoRenews) riskFlags.push('存在自动续费条款，到期前需主动检查取消路径。');
    return { classification: '付费试用', reasons, riskFlags };
  }

  if (input.requiresPaymentMethod) {
    riskFlags.push('要求绑定付款方式，需重点核对试用期满是否自动扣费。');
  }
  if (input.autoRenews) {
    riskFlags.push('存在自动续费机制，并非无条件免费。');
  }

  if (input.isTimeLimited) {
    reasons.push('明确存在体验时长上限，归类为“限时试用”。');
    return { classification: '限时试用', reasons, riskFlags };
  }

  if (input.requiresEligibility) {
    reasons.push('需满足特定身份或活动门槛（如学生认证、教育邮箱、邀请资格），归类为“资格优惠”。');
    return { classification: '资格优惠', reasons, riskFlags };
  }

  if (input.hasQuotaLimit) {
    reasons.push('无付费门槛且不限体验期，但存在明确流量/次数额度上限，归类为“周期免费额度”。');
    return { classification: '周期免费额度', reasons, riskFlags };
  }

  reasons.push('免费开放、有明确来源且无短期体验截止日，归类为“长期免费计划”（仍需关注条款变更）。');
  return { classification: '长期免费计划', reasons, riskFlags };
}

export interface BudgetFilterInput {
  monthlyBudgetCny: number;
  maxUpfrontCny: number;
  neededMonthlyGB: number;
  allowAnnual: boolean;
  allowOneTime: boolean;
}

export interface BudgetMatchResult {
  matchedPlans: Array<{
    plan: Plan;
    effectiveMonthlyCny: number | null;
    nominalCostPerGB: number | null;
    matchReason: string;
  }>;
  isZeroBudgetEmpty: boolean;
  notice: string;
}

/**
 * 工具 08｜预算方案选择器
 * 严格遵循客观过滤：商业展示优先级不干预计算结果；
 * 当预算为 0 且无已核验免费套餐时，如实返回空匹配，不自动替换为付费结果。
 */
export function selectPlansByBudget(plans: Plan[], input: BudgetFilterInput): BudgetMatchResult {
  const { monthlyBudgetCny, maxUpfrontCny, neededMonthlyGB, allowAnnual, allowOneTime } = input;

  if (monthlyBudgetCny === 0) {
    const freePlans = plans.filter((p) => p.actualPriceCny === 0 && p.billingCycle === 'free');
    if (freePlans.length === 0) {
      return {
        matchedPlans: [],
        isZeroBudgetEmpty: true,
        notice:
          '当前已核验套餐数据库中暂无 0 元免费机场套餐记录。按本站中立原则，不会自动用付费套餐替代您的 0 元预算结果。',
      };
    }
  }

  const matched = plans
    .filter((plan) => {
      if (plan.billingCycle === 'annual' && !allowAnnual) return false;
      if (plan.billingCycle === 'one_time' && !allowOneTime) return false;
      if (plan.actualPriceCny > maxUpfrontCny) return false;

      if (plan.billingCycle === 'one_time') {
        const total = plan.totalQuotaGB ?? 0;
        return total >= neededMonthlyGB;
      }

      const months = plan.coverageMonths ?? 1;
      const monthlyAvg = plan.actualPriceCny / months;
      const quota = plan.monthlyQuotaGB ?? 0;
      return monthlyAvg <= monthlyBudgetCny && quota >= neededMonthlyGB;
    })
    .map((plan) => {
      const cost = calculateRealCost({
        actualPriceCny: plan.actualPriceCny,
        billingCycle: plan.billingCycle === 'free' ? 'monthly' : plan.billingCycle,
        coverageMonths: plan.coverageMonths,
        monthlyQuotaGB: plan.monthlyQuotaGB,
        totalQuotaGB: plan.totalQuotaGB,
      });
      return {
        plan,
        effectiveMonthlyCny: cost.monthlyAverageCny,
        nominalCostPerGB: cost.nominalCostPerGB,
        matchReason:
          plan.billingCycle === 'one_time'
            ? `一次性支付 ${plan.actualPriceCny} 元（总流量 ${plan.totalQuotaGB}GB，不按月刷新）`
            : `折合月均 ${cost.monthlyAverageCny?.toFixed(2)} 元/月，每月 ${plan.monthlyQuotaGB}GB（一次实付 ${plan.actualPriceCny} 元）`,
      };
    })
    .sort((a, b) => {
      const costA = a.effectiveMonthlyCny ?? a.plan.actualPriceCny;
      const costB = b.effectiveMonthlyCny ?? b.plan.actualPriceCny;
      if (costA !== costB) return costA - costB;
      return (a.nominalCostPerGB ?? 999) - (b.nominalCostPerGB ?? 999);
    });

  return {
    matchedPlans: matched,
    isZeroBudgetEmpty: false,
    notice:
      matched.length > 0
        ? `共匹配 ${matched.length} 个满足硬性条件的已核验套餐，按月均/实付成本从低到高客观排序。`
        : '当前条件下无完全匹配的已核验套餐，可尝试放宽一次性支付上限、月预算或允许年付/一次性包。',
  };
}

/** 研究 07｜品牌信息透明度评分（仅衡量公开披露字段完整度，与性能无关） */
export function calculateTransparencyScore(brand: Brand): {
  filled: number;
  total: number;
  percent: number;
} {
  const checks = [
    brand.plans.length > 0,
    brand.billingCycles.length > 0,
    brand.trafficQuota !== null,
    brand.resetPolicy !== null,
    brand.deviceLimit !== null,
    brand.paymentMethods.length > 0,
    brand.sourceIds.length > 0,
    Boolean(brand.lastReviewedAt),
  ];
  const filled = checks.filter(Boolean).length;
  return {
    filled,
    total: checks.length,
    percent: Math.round((filled / checks.length) * 100),
  };
}
