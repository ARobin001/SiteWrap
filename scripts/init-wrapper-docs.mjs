#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const getArg = (name, fallback = '') => {
  const idx = args.indexOf(name);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const output = path.resolve(getArg('--output', 'docs/wrapper'));
const appName = getArg('--app-name', 'ExampleDesktop');
const displayName = getArg('--display-name', appName);
const url = getArg('--url', 'https://app.example.com');
const force = args.includes('--force');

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
  spec.target.baseUrl = url;
  spec.target.trustedOrigins = [new URL(url).origin];
  spec.workspace.appFolder = displayName;
  fs.writeFileSync(jsonTarget, JSON.stringify(spec, null, 2) + '\n');
  console.log(`WROTE ${jsonTarget}`);
}

console.log('\nNext:');
console.log('1. Complete docs/wrapper/recon.md (authorization, login, downloads, permissions).');
console.log('2. Complete docs/wrapper/wrapper-spec.json and set authorization.confirmed=true.');
const relativeSkill = path.relative(process.cwd(), skillRoot) || '.';
console.log(
  `3. Run: node "${path.join(relativeSkill, 'scripts', 'validate-wrapper-spec.mjs')}" docs/wrapper/wrapper-spec.json`
);
console.log('4. Get user confirmation before implementation.');
