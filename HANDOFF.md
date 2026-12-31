# HANDOFF｜项目交接与运维指南

## 1. 交付产物清单
1. 完整可维护源码：`src/`, `scripts/`, `tests/`, `public/`, `docs/`
2. 可直接部署的静态构建产物：`dist/`（109 个 HTML 页面 + Pagefind 索引 + Sitemap）
3. 事实数据库与审计清单：`src/data/*`, `DATA-AUDIT.md`, `DATA-STATUS.json`, `source-registry.json`, `data-conflicts.json`, `missing-fields.csv`
4. SEO / 内容 / 关键词 / 内链资产：`SEO-AUDIT.md`, `KEYWORD-MASTER.csv`, `KEYWORD-OWNERSHIP.csv`, `TOPIC-CLUSTERS.json`, `PAGE-KEYWORD-MATRIX.csv`, `INTERNAL-LINK-GRAPH.json`, `PAGE-DEPTH-MANIFEST.json`, `PILLAR-MANIFEST.json`, `SEARCH-GROWTH-REPORT.md`
5. 真实浏览器截图：`reports/screenshots/*.png`（12 张）
6. Apache 部署说明：`docs/APACHE-DEPLOYMENT.md` & `docs/.htaccess.example`

## 2. 后续扩展品牌与内容操作流
1. 补充品牌套餐：编辑 `src/data/brands/brands.json` 与 `src/data/plans/plans.json`
2. 扩写旗舰文章：编辑 `src/content/pages/*.md`
3. 一键校验与重新构建：
   ```bash
   npm run check && npm run build && npm run generate:reports && npm run test && npm run test:e2e
   ```
4. 商业开关切换：修改 `src/data/site.ts` 中的 `enableAffiliateLinks` 为 `false` 即可关闭全部推广出口而不影响任何知识与计算功能。
