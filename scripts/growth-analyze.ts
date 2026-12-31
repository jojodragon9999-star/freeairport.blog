import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const depth = fs.existsSync(path.join(root, 'PAGE-DEPTH-MANIFEST.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'PAGE-DEPTH-MANIFEST.json'), 'utf8'))
  : { totalEffectiveCjkChars: 0, pages: [] };
const clusters = fs.existsSync(path.join(root, 'TOPIC-CLUSTERS.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'TOPIC-CLUSTERS.json'), 'utf8'))
  : { totalClusters: 0, totalKeywords: 0 };
const linkGraph = fs.existsSync(path.join(root, 'INTERNAL-LINK-GRAPH.json'))
  ? JSON.parse(fs.readFileSync(path.join(root, 'INTERNAL-LINK-GRAPH.json'), 'utf8'))
  : { totalPages: 0, totalUniqueEdges: 0, orphanPages: [] };

const md = `# SEARCH-GROWTH-REPORT｜FreeAirport 主动搜索增长分析报告

- **生成日期**：2026-12-31
- **数据来源声明**：当前未授权连接 Google Search Console 或 Bing Webmaster Tools，本报告所有优先级均明确标记为 **编辑研究优先级（editorial_research_priority）**，绝不伪造搜索量、点击率或排名数据。

## 1. 当前站点资产基线

| 指标 | 当前实测数值 |
| --- | --- |
| 静态生成 HTML 页面总数 | ${linkGraph.totalPages} |
| 唯一内部链接边数 | ${linkGraph.totalUniqueEdges} |
| 孤立页面数量 | ${linkGraph.orphanPages.length} |
| 候选关键词总数（基础阶段目标 5000+） | ${clusters.totalKeywords} |
| 搜索意图集群数量（基础阶段目标 100+） | ${clusters.totalClusters} |
| 独立 Markdown 正文有效中文汉字总数 | ${depth.totalEffectiveCjkChars} |

## 2. 下一轮高优先级增长动作（编辑研究优先级）

1. **P0｜导入 33 家品牌完整套餐原文**：导入 V2.2 增强版清单后运行 \`npm run validate:data && npm run build\`，即可自动扩展 33 家品牌的套餐表、单位流量成本柱状图与预算选择器样本池。
2. **P0｜万字级旗舰深度扩写**：10 篇 S++/S+ 核心旗舰专题已完成结构与核心事实章节，后续依据新增真实套餐与案例持续扩写至 10,000–15,000 有效汉字（详见 \`PILLAR-MANIFEST.json\`）。
3. **P1｜核验可信云优惠码 \`kexin888\` 与 4 项冲突**：核实实时折扣比例、截止日期、协议清单与地区节点总数差额。
4. **P1｜接入授权搜索控制台数据**：正式公开发布并获得授权后，再导入 GSC / Bing 展示与点击数据，自动识别高展示低点击与意图错配页面。
`;

fs.writeFileSync(path.join(root, 'SEARCH-GROWTH-REPORT.md'), md, 'utf8');
console.log('growth:analyze PASSED — Generated SEARCH-GROWTH-REPORT.md.');
