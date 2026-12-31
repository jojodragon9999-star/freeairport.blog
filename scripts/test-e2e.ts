import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');

const mimeTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer(port: number): Promise<http.Server> {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.statusCode = 404;
        const p404 = path.join(distDir, '404.html');
        res.end(fs.existsSync(p404) ? fs.readFileSync(p404) : 'Not Found');
        return;
      }
      const ext = path.extname(filePath);
      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
      res.end(fs.readFileSync(filePath));
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function run() {
  const port = 4399;
  const server = await startServer(port);
  const base = `http://127.0.0.1:${port}`;
  const routesToCheck = [
    { path: '/', mustInclude: ['免费机场', 'freeairport.blog', '免费额度，', '可信云', '96 元 / 年', '60 GB / 月'] },
    { path: '/free-airport/', mustInclude: ['免费机场完整选择指南', '直接答案'] },
    { path: '/brands/', mustInclude: ['机场品牌数据库', '可信云', '暮光加速', '微风网络', '飞猫云', '大佬云', '极连云'] },
    { path: '/brands/kexinyun/', mustInclude: ['可信云', '96 元', '60GB', '57', 'kexin888', '含推广链接'] },
    { path: '/brands/kexinyun/plans/', mustInclude: ['年费小礼包', '基础版 Basic', '轻量不限时包', '50 元'] },
    { path: '/brands/kexinyun/coupon/', mustInclude: ['kexin888', '待核验', '不参与优惠'] },
    { path: '/tools/traffic-calculator/', mustInclude: ['FreeAirport 免费额度计算器', '剩余可用额度 Q'] },
    { path: '/tools/budget-selector/', mustInclude: ['预算方案选择器'] },
    { path: '/research/', mustInclude: ['FreeAirport 原创研究室', '信息披露完整度'] },
    { path: '/clients/', mustInclude: ['Clash Verge Rev', 'v2rayN', 'sing-box', 'Shadowrocket'] },
    { path: '/pagefind/pagefind.js', mustInclude: ['pagefind'] },
    { path: '/sitemap-index.xml', mustInclude: ['https://freeairport.blog/'] },
    { path: '/robots.txt', mustInclude: ['Sitemap: https://freeairport.blog/sitemap-index.xml'] },
  ];

  let failed = 0;
  try {
    for (const check of routesToCheck) {
      const res = await fetch(`${base}${check.path}`);
      const text = await res.text();
      if (res.status !== 200) {
        console.error(`FAIL ${check.path}: HTTP ${res.status}`);
        failed++;
        continue;
      }
      for (const kw of check.mustInclude) {
        if (!text.includes(kw)) {
          console.error(`FAIL ${check.path}: missing expected content "${kw}"`);
          failed++;
        }
      }
    }

    // Check 404 returns 404
    const res404 = await fetch(`${base}/non-existent-route-check/`);
    if (res404.status !== 404) {
      console.error(`FAIL 404 check: expected 404, got ${res404.status}`);
      failed++;
    }
  } finally {
    server.close();
  }

  if (failed > 0) {
    console.error(`test:e2e FAILED with ${failed} error(s).`);
    process.exit(1);
  }
  console.log(`test:e2e PASSED — ${routesToCheck.length} live HTTP routes + 404 + Pagefind asset verified against dist/.`);
}

run();
