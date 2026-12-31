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
const issues: string[] = [];

for (const f of files) {
  const rel = path.relative(distDir, f).replace(/\\/g, '/');
  const html = fs.readFileSync(f, 'utf8');
  if (!html.includes('lang="zh-CN"')) issues.push(`${rel}: missing lang="zh-CN"`);
  if (!html.includes('class="skip-link"')) issues.push(`${rel}: missing skip-link`);
  if (!html.includes('<main id="main-content"')) issues.push(`${rel}: missing <main id="main-content">`);
  const imgs = html.matchAll(/<img\b[^>]*>/gi);
  for (const m of imgs) {
    if (!/\balt="/i.test(m[0])) issues.push(`${rel}: <img> missing alt attribute`);
  }
}

if (issues.length > 0) {
  console.error(`audit:accessibility FAILED with ${issues.length} issue(s):`);
  issues.slice(0, 20).forEach((i) => console.error('  -', i));
  process.exit(1);
}

console.log(`audit:accessibility PASSED — ${files.length} pages checked for lang, skip-link, landmark <main>, and image alt.`);
