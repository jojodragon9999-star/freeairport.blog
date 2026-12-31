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

const htmlFiles = walkHtml(distDir);
const validRoutes = new Set<string>();

function fileToRoute(file: string): string {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

for (const f of htmlFiles) {
  validRoutes.add(fileToRoute(f));
}
validRoutes.add('/sitemap-index.xml');
validRoutes.add('/robots.txt');
validRoutes.add('/llms.txt');

const broken: Array<{ from: string; href: string }> = [];
let totalInternalLinks = 0;

for (const f of htmlFiles) {
  const route = fileToRoute(f);
  const html = fs.readFileSync(f, 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const matches = html.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g);
  for (const m of matches) {
    const target = m[1];
    if (target.startsWith('/_astro/') || target.startsWith('/brand/') || target.endsWith('.svg') || target.endsWith('.ico')) {
      continue;
    }
    totalInternalLinks++;
    const normalized = target.endsWith('/') || target.includes('.') ? target : `${target}/`;
    if (!validRoutes.has(target) && !validRoutes.has(normalized)) {
      broken.push({ from: route, href: target });
    }
  }
}

if (broken.length > 0) {
  console.error(`validate:links FAILED — ${broken.length} broken internal link(s):`);
  broken.slice(0, 30).forEach((b) => console.error(`  ${b.from} -> ${b.href}`));
  process.exit(1);
}

console.log(`validate:links PASSED — ${htmlFiles.length} HTML pages checked, ${totalInternalLinks} internal links verified, 0 broken.`);
