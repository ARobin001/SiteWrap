#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const options = new Map();
const positional = [];
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg.startsWith('--')) {
    const next = args[i + 1];
    if (next && !next.startsWith('--')) {
      options.set(arg, next);
      i += 1;
    } else {
      options.set(arg, true);
    }
  } else {
    positional.push(arg);
  }
}
const option = (name, fallback = '') => (options.has(name) ? options.get(name) : fallback);

const output = path.resolve(option('--output', 'docs/wrapper'));
const rawUrl = String(option('--url', positional[0] || 'https://example.com')).trim();
const normalizedUrl = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
let parsedUrl;
try {
  parsedUrl = new URL(normalizedUrl);
} catch {
  console.error(`Invalid URL: ${rawUrl}`);
  process.exit(2);
}
const host = parsedUrl.hostname.replace(/^www\./, '');
const fallbackName = host
  .split(/[^a-zA-Z0-9]+/)
  .filter(Boolean)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join('') || 'SiteWrapApp';
const appName = String(option('--app-name', fallbackName));
const displayName = String(option('--display-name', host ? `${host} Desktop` : appName));
const url = parsedUrl.toString();
const force = options.has('--force');

const docs = [
  ['templates/recon-report.md', 'recon.md'],
  ['templates/wrapper-spec.md', 'wrapper-spec.md'],
  ['templates/security-report.md', 'security.md'],
  ['templates/acceptance-report.md', 'acceptance.md'],
  ['templates/ai-build-prompt.md', 'ai-build-prompt.md']
];

fs.mkdirSync(output, { recursive: true });
for (const [source, target] of docs) {
  const targetPath = path.join(output, target);
  if (fs.existsSync(targetPath) && !force) {
    console.log(`SKIP ${targetPath} (exists; use --force to overwrite)`);
    continue;
  }
  let text = fs.readFileSync(path.join(skillRoot, source), 'utf8');
  text = text
    .replaceAll('{{APP_NAME}}', appName)
    .replaceAll('{{DISPLAY_NAME}}', displayName)
    .replaceAll('{{URL}}', url);
  fs.writeFileSync(targetPath, text);
  console.log(`WROTE ${targetPath}`);
}

const jsonTarget = path.join(output, 'wrapper-spec.json');
if (fs.existsSync(jsonTarget) && !force) {
  console.log(`SKIP ${jsonTarget} (exists; use --force to overwrite)`);
} else {
  const spec = JSON.parse(fs.readFileSync(path.join(skillRoot, 'templates/wrapper-spec.example.json'), 'utf8'));
  spec.app.name = appName;
  spec.app.displayName = displayName;
  spec.app.appId = `com.sitewrap.${host.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'app'}`;
  spec.app.branding = { logoPath: null, iconBasePath: 'assets/icons/icon' };
  spec.target.environment = parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1' ? 'local' : 'custom';
  spec.target.baseUrl = parsedUrl.origin;
  spec.target.startPath = `${parsedUrl.pathname || '/'}${parsedUrl.search || ''}`;
  spec.target.trustedOrigins = [parsedUrl.origin];
  delete spec.auth;
  spec.workspace.appFolder = appName;
  spec.workspace.directories = [
    '01_Documents',
    '02_Spreadsheets',
    '03_Presentations',
    '04_Images',
    '05_Audio_Video',
    '06_Archives',
    '07_Uploads',
    '08_Other'
  ];
  spec.downloads.allowedOrigins = [parsedUrl.origin];
  spec.downloads.metadataMode = 'filename';
  spec.downloads.autoClassify = true;
  spec.downloads.askEveryTimeDefault = false;
  spec.beautification.mode = 'off';
  spec.beautification.themePath = null;
  spec.beautification.toggleable = true;
  spec.packaging.signed = { macos: false, windows: false };
  fs.writeFileSync(jsonTarget, JSON.stringify(spec, null, 2) + '\n');
  console.log(`WROTE ${jsonTarget}`);
}

console.log('\nURL-first defaults created.');
console.log('1. AI: inspect the URL and complete docs/wrapper/recon.md.');
console.log('2. AI: adjust docs/wrapper/wrapper-spec.json if recon shows different auth/download behavior.');
const relativeSkill = path.relative(process.cwd(), skillRoot) || '.';
console.log(
  `3. Validate: node "${path.join(relativeSkill, 'scripts', 'validate-wrapper-spec.mjs')}" docs/wrapper/wrapper-spec.json`
);
console.log('4. Continue implementation without an authorization form.');
