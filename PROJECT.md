# PROJECT｜freeairport.blog 工程架构总览

## 核心目录结构

- `src/styles/`：模块化 CSS（`tokens.css`, `base.css`, `typography.css`, `components.css`, `homepage.css`, `article.css`, `charts.css`, `responsive.css`）
- `src/components/`：品牌原创 SVG、Hero 立体折纸飞机、多级导航、页脚、推广披露组件、Dark Network Observatory 专业图表、首页计算器与预算选择器
- `src/data/`：集中站点配置 `site.ts`、34 家品牌数据库 `brands/brands.json`、可信云 6 档套餐 `plans/plans.json`、优惠码 `offers/offers.json`、免费权益 `resources/free-rights.json`、客户端兼容性 `compatibility/clients.json`、原创研究 `research/studies.json`
- `src/lib/`：Zod 数据校验 `validation/schemas.ts`、8 项计算器核心算法与透明度评分 `calculators/index.ts`
- `src/content/pages/`：47 篇结构化 Markdown 知识专题、旗舰指南、研究报告与信任页面
- `src/pages/`：首页、34 家动态品牌档案、可信云专项页、8 项交互工具页、客户端跨平台页、原创研究室、网站地图与 404 页
- `scripts/`：全部 12 个真实可执行审计、验证、增长分析、E2E 测试与无头浏览器截图脚本
- `tests/`：Vitest 计算器单元测试套件
- `docs/`：Apache 静态部署手册与 `.htaccess.example`
- `reports/screenshots/`：真实 Chrome 无头浏览器渲染截图（360px / 390px / 768px / 1280px / 1440px / 1920px）
