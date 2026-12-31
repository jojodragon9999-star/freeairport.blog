# 免费机场（FreeAirport）— `freeairport.blog`

独立第三方中文旗舰知识门户，聚焦**免费权益条件透明化、免费额度计算与订阅真实成本研究**。

- **正式域名**：`https://freeairport.blog/`
- **中文品牌**：免费机场 ｜ **英文品牌**：FreeAirport ｜ **简称**：FA
- **技术栈**：Astro 5 + TypeScript + MDX + Zod + 模块化 CSS（Free Flight / 自由纸航）+ Pagefind 静态搜索 + Vitest
- **目标环境**：Apache 静态网站（构建输出目录：`dist/`）
- **站长联系**：Telegram `@yzq1529561465`（仅用于本站反馈与纠错，非任何第三方品牌客服）

## 常用工程命令

```bash
npm run dev                 # 本地开发预览
npm run check               # Astro + TypeScript 严格类型检查
npm run build               # 静态构建 dist/ + 自动生成 Pagefind 中文搜索索引
npm run preview             # 本地预览静态构建产物
npm run test                # Vitest 计算器单元测试（13 项边界用例）
npm run test:e2e            # 静态站点实时 HTTP 路由 + 404 + Pagefind 验收测试
npm run validate:data       # Zod 校验品牌、套餐与免费权益数据库
npm run validate:brands     # 核对 34 家品牌唯一 ID、顺序与推广链接映射
npm run validate:links      # 扫描全部静态 HTML 内部链接，确保 0 死链
npm run validate:seo        # 校验 Title/Description/Canonical/H1/Sitemap/robots
npm run audit:content       # 精确统计独立正文有效中文汉字并生成指纹清单
npm run audit:keywords      # 生成 5000+ 候选关键词与 100+ 意图集群资产
npm run audit:internal-links# 生成全站语义内链图与孤立页检查
npm run audit:evidence      # 生成事实证据登记表与研究清单
npm run audit:accessibility # 校验 lang/skip-link/main/alt 等基础可访问性
npm run generate:search     # 单独重新生成 Pagefind 全文搜索索引
npm run generate:reports    # 一键运行全部 10 项数据/内容/SEO/增长审计
npm run growth:analyze      # 输出主动搜索增长分析报告
```

## 商业与隐私原则

- 全部 8 项计算工具在浏览器本地执行，不上传用户输入数据。
- 商业推广链接集中配置于 `src/data/brands/brands.json`，并可通过 `src/data/site.ts` 的 `enableAffiliateLinks` 一键关闭；关闭后全站知识、研究与计算工具仍可独立使用。
- 详细部署步骤见 [docs/APACHE-DEPLOYMENT.md](./docs/APACHE-DEPLOYMENT.md)。
