import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walkHtml(distDir);
const titles = new Map<string, string[]>();
const descs = new Map<string, string[]>();
const issues: string[] = [];

for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;

  if (!titleMatch) issues.push(`${rel}: missing <title>`);
  if (!descMatch) issues.push(`${rel}: missing meta description`);
  if (!canonMatch) issues.push(`${rel}: missing canonical`);
  if (canonMatch && !canonMatch[1].startsWith('https://freeairport.blog/')) {
    issues.push(`${rel}: non-canonical origin ${canonMatch[1]}`);
  }
  if (h1Count !== 1) issues.push(`${rel}: expected 1 <h1>, found ${h1Count}`);

  if (titleMatch) {
    const t = titleMatch[1].trim();
    titles.set(t, [...(titles.get(t) || []), rel]);
  }
  if (descMatch) {
    const d = descMatch[1].trim();
    descs.set(d, [...(descs.get(d) || []), rel]);
  }
}

for (const [t, pages] of titles.entries()) {
  if (pages.length > 1) issues.push(`Duplicate title "${t}" on: ${pages.join(', ')}`);
}
for (const [, pages] of descs.entries()) {
  if (pages.length > 1) issues.push(`Duplicate description on: ${pages.join(', ')}`);
}

const hasRobots = fs.existsSync(path.join(distDir, 'robots.txt'));
const hasSitemap = fs.existsSync(path.join(distDir, 'sitemap-index.xml'));
if (!hasRobots) issues.push('Missing dist/robots.txt');
if (!hasSitemap) issues.push('Missing dist/sitemap-index.xml');

const report = `# SEO-AUDIT｜freeairport.blog 技术 SEO 自动审计报告

- **审计日期**：2026-12-31
- **扫描静态 HTML 页面数**：${files.length}
- **robots.txt**：${hasRobots ? '已生成' : '缺失'}
- **sitemap-index.xml**：${hasSitemap ? '已生成' : '缺失'}
- **发现问题数**：${issues.length}

${issues.length === 0 ? '所有页面均具备唯一 Title、唯一 Meta Description、规范 `https://freeairport.blog/` Canonical 及单一 H1 结构。' : issues.map((i) => `- ${i}`).join('\n')}
`;

fs.writeFileSync(path.join(process.cwd(), 'SEO-AUDIT.md'), report, 'utf8');

if (issues.length > 0) {
  console.error(`validate:seo FAILED with ${issues.length} issue(s). See SEO-AUDIT.md`);
  issues.slice(0, 20).forEach((i) => console.error('  -', i));
  process.exit(1);
}

console.log(`validate:seo PASSED — ${files.length} pages audited, 0 issues. Wrote SEO-AUDIT.md`);
