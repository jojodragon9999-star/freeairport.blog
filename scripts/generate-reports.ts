import { execSync } from 'node:child_process';

const commands = [
  'npm run validate:data',
  'npm run validate:brands',
  'npm run validate:links',
  'npm run validate:seo',
  'npm run audit:content',
  'npm run audit:keywords',
  'npm run audit:internal-links',
  'npm run audit:evidence',
  'npm run audit:accessibility',
  'npm run growth:analyze',
];

for (const cmd of commands) {
  console.log(`\n>>> Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

console.log('\nAll engineering reports and audits generated successfully.');
