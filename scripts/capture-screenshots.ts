import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);

import os from 'node:os';
const distDir = path.join(process.cwd(), 'dist');
const outDir = path.join(process.cwd(), 'reports/screenshots');
fs.mkdirSync(outDir, { recursive: true });
const chromeProfileDir = path.join(os.tmpdir(), `fa-chrome-${Date.now()}`);
fs.mkdirSync(chromeProfileDir, { recursive: true });

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
if (!fs.existsSync(chromePath)) {
  console.error('Chrome executable not found at', chromePath);
  process.exit(1);
}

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
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath);
      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
      res.end(fs.readFileSync(filePath));
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

const shots = [
  { file: 'desktop-home-1440.png', route: '/', size: '1440,2200' },
  { file: 'desktop-home-1920.png', route: '/', size: '1920,1200' },
  { file: 'desktop-home-1280.png', route: '/', size: '1280,1000' },
  { file: 'tablet-home-768.png', route: '/', size: '768,1400' },
  { file: 'mobile-home-390.png', route: '/', size: '390,1400' },
  { file: 'mobile-home-360.png', route: '/', size: '360,1200' },
  { file: 'flagship-article.png', route: '/free-airport/', size: '1440,1400' },
  { file: 'brands-database.png', route: '/brands/', size: '1440,1400' },
  { file: 'kexinyun-profile.png', route: '/brands/kexinyun/', size: '1440,1600' },
  { file: 'traffic-calculator.png', route: '/tools/traffic-calculator/', size: '1440,1200' },
  { file: 'plan-comparison.png', route: '/tools/plan-comparison/', size: '1440,1200' },
  { file: 'research-charts.png', route: '/research/', size: '1440,1400' },
];

async function run() {
  const port = 4401;
  const server = await startServer(port);
  const base = `http://127.0.0.1:${port}`;
  try {
    for (const s of shots) {
      const targetFile = path.join(outDir, s.file);
      await execFileAsync(
        chromePath,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--no-first-run',
          '--disable-extensions',
          `--user-data-dir=${chromeProfileDir}`,
          '--hide-scrollbars',
          `--window-size=${s.size}`,
          `--screenshot=${targetFile}`,
          `${base}${s.route}`,
        ],
        { timeout: 30000 }
      );
      console.log(`Captured: reports/screenshots/${s.file} (${s.size}) <- ${s.route}`);
    }
  } finally {
    server.close();
  }
}

run();
