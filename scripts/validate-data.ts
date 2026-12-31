import fs from 'node:fs';
import path from 'node:path';
import { BrandSchema, PlanSchema, FreeRightSchema } from '../src/lib/validation/schemas';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans/plans.json'), 'utf8'));
const freeRights = JSON.parse(fs.readFileSync(path.join(root, 'src/data/resources/free-rights.json'), 'utf8'));

let errors = 0;

for (const b of brands) {
  const res = BrandSchema.safeParse(b);
  if (!res.success) {
    console.error('Invalid brand:', b.id, res.error.flatten());
    errors++;
  }
}

for (const p of plans) {
  const res = PlanSchema.safeParse(p);
  if (!res.success) {
    console.error('Invalid plan:', p.planId, res.error.flatten());
    errors++;
  }
}

for (const f of freeRights) {
  const res = FreeRightSchema.safeParse(f);
  if (!res.success) {
    console.error('Invalid freeRight:', f.resourceId, res.error.flatten());
    errors++;
  }
}

// Verify Kexinyun is NOT marked free_verified
const kxy = brands.find((b: any) => b.slug === 'kexinyun');
if (!kxy || kxy.serviceType !== 'paid_service') {
  console.error('CRITICAL: Kexinyun must be classified as paid_service');
  errors++;
}

// Verify Kexinyun annual plan = 96 CNY / 12 months / 60GB/mo
const annualPlan = plans.find((p: any) => p.planId === 'kexinyun-annual-60g');
if (!annualPlan || annualPlan.actualPriceCny !== 96 || annualPlan.coverageMonths !== 12 || annualPlan.monthlyQuotaGB !== 60) {
  console.error('CRITICAL: Kexinyun annual plan integrity mismatch');
  errors++;
}

// Verify Kexinyun one-time plan = 50 CNY / 50GB total / null monthlyQuotaGB
const oneTimePlan = plans.find((p: any) => p.planId === 'kexinyun-onetime-50g');
if (!oneTimePlan || oneTimePlan.actualPriceCny !== 50 || oneTimePlan.totalQuotaGB !== 50 || oneTimePlan.monthlyQuotaGB !== null) {
  console.error('CRITICAL: Kexinyun one-time plan integrity mismatch');
  errors++;
}

if (errors > 0) {
  console.error(`validate:data FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `validate:data PASSED — ${brands.length} brands, ${plans.length} plans, ${freeRights.length} free-rights validated via Zod.`
);
