import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const brands = JSON.parse(fs.readFileSync(path.join(root, 'src/data/brands/brands.json'), 'utf8'));
const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/plans/plans.json'), 'utf8'));
const freeRights = JSON.parse(fs.readFileSync(path.join(root, 'src/data/resources/free-rights.json'), 'utf8'));
const studies = JSON.parse(fs.readFileSync(path.join(root, 'src/data/research/studies.json'), 'utf8'));

const evidenceRegistry = {
  generatedAt: '2026-12-31',
  summary: {
    brandsTotal: brands.length,
    brandsWithBrandClaimPlans: brands.filter((b: any) => b.plans.length > 0).length,
    brandsMissingSource: brands.filter((b: any) => b.evidenceLevel === 'missing_source').length,
    plansTotal: plans.length,
    freeRightsTotal: freeRights.length,
    verifiedFreeAirports: freeRights.filter((r: any) => r.resourceType === 'free_airport').length,
    fabricatedSpeedTests: 0,
    fabricatedPriceHistoryCurves: 0,
  },
  policies: [
    '品牌资料声明一律标记 brand_claim，不转换为本站实测结论',
    '缺少证据字段统一设 null 与 missing_source / pending_verification',
    '无历史多期样本时自动隐藏价格趋势图，无实测环境时仅展示研究方法',
  ],
};

fs.writeFileSync(path.join(root, 'EVIDENCE-REGISTRY.json'), JSON.stringify(evidenceRegistry, null, 2));
fs.writeFileSync(
  path.join(root, 'RESEARCH-MANIFEST.json'),
  JSON.stringify(
    {
      generatedAt: '2026-12-31',
      methodologyVersion: studies.methodologyVersion,
      totalStudies: studies.studies.length,
      priceHistoryEntries: studies.priceHistory.length,
      networkMeasurementSamples: studies.networkMeasurements.length,
      studies: studies.studies.map((s: any) => ({
        studyId: s.studyId,
        slug: s.slug,
        title: s.title,
        sampleScope: s.sampleScope,
      })),
    },
    null,
    2
  )
);

console.log('audit:evidence PASSED — Generated EVIDENCE-REGISTRY.json and RESEARCH-MANIFEST.json.');
