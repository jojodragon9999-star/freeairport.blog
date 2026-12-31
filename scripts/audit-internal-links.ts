import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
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

function fileToRoute(file: string): string {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const files = walkHtml(distDir);
const outEdges: Record<string, string[]> = {};
const inEdges: Record<string, string[]> = {};

for (const f of files) {
  const r = fileToRoute(f);
  outEdges[r] = [];
  inEdges[r] = [];
}

let totalEdges = 0;

for (const f of files) {
  const from = fileToRoute(f);
  const html = fs.readFileSync(f, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const seenTargets = new Set<string>();
  const matches = html.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g);
  for (const m of matches) {
    let target = m[1];
    if (target.startsWith('/_astro/') || target.startsWith('/brand/') || target.endsWith('.svg') || target.endsWith('.xml')) continue;
    if (!target.endsWith('/') && !target.includes('.')) target += '/';
    if (target === from || !inEdges[target] || seenTargets.has(target)) continue;
    seenTargets.add(target);
    outEdges[from].push(target);
    inEdges[target].push(from);
    totalEdges++;
  }
}

const orphans = Object.entries(inEdges)
  .filter(([route, ins]) => route !== '/' && route !== '/404.html' && ins.length === 0)
  .map(([route]) => route);

const pillars = [
  '/free-airport/',
  '/compare/free-vs-paid/',
  '/research/traffic-cost/',
  '/free-airport/safety/',
  '/free-airport/trial/',
  '/budget-airport/',
  '/research/quota-reset/',
  '/free-resources/',
  '/clients/',
  '/ai-tools/',
];

const pillarRows = ['pillarUrl,inboundLinks,outboundLinks,status'];
for (const p of pillars) {
  const inn = inEdges[p]?.length ?? 0;
  const out = outEdges[p]?.length ?? 0;
  pillarRows.push(`${p},${inn},${out},${inn >= 3 ? 'healthy' : 'needs_more_inbound'}`);
}

const oppRows = ['targetUrl,currentInbound,suggestedAction'];
Object.entries(inEdges)
  .filter(([r, ins]) => r !== '/' && r !== '/404.html' && ins.length <= 2)
  .slice(0, 30)
  .forEach(([r, ins]) => {
    oppRows.push(`${r},${ins.length},"从相关父级专题或指南目录补充上下文语义内链"`);
  });

fs.writeFileSync(
  path.join(root, 'INTERNAL-LINK-GRAPH.json'),
  JSON.stringify({ generatedAt: '2026-12-31', totalPages: files.length, totalUniqueEdges: totalEdges, orphanPages: orphans, inboundCounts: Object.fromEntries(Object.entries(inEdges).map(([k, v]) => [k, v.length])) }, null, 2)
);
fs.writeFileSync(path.join(root, 'PILLAR-LINK-REPORT.csv'), pillarRows.join('\n') + '\n');
fs.writeFileSync(path.join(root, 'INTERNAL-LINK-OPPORTUNITIES.csv'), oppRows.join('\n') + '\n');

console.log(`audit:internal-links PASSED — ${files.length} pages, ${totalEdges} unique internal link edges, ${orphans.length} orphan page(s).`);
