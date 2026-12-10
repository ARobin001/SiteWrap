#!/usr/bin/env node
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];

function check(name, fn) {
  try {
    fn();
    checks.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    checks.push({ name, ok: false, error: error.message });
    console.error(`FAIL  ${name}\n      ${error.message}`);
  }
}

function runNode(script, args = []) {
  return spawnSync(process.execPath, [path.join(root, script), ...args], {
    cwd: root,
    encoding: 'utf8'
  });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
}

function assertFiles(files) {
  for (const file of files) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing ${file}`);
  }
}

function markdownLinks() {
  const markdownFiles = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!['node_modules', '.git', '.github'].includes(entry.name)) walk(full);
      } else if (entry.name.endsWith('.md')) {
        markdownFiles.push(full);
      }
    }
  };
  walk(root);
  const broken = [];
  for (const file of markdownFiles) {
    const original = fs.readFileSync(file, 'utf8');
    const text = original.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
    const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
    let match;
    while ((match = regex.exec(text))) {
      let target = match[1].trim();
      if (!target || target.startsWith('#') || /^(https?:|mailto:|tel:)/.test(target)) continue;
      target = target.split('#')[0].split('?')[0];
      if (!target || target.startsWith('{{')) continue;
      const resolved = target.startsWith('/')
        ? path.join(root, target.slice(1))
        : path.resolve(path.dirname(file), target);
      if (!fs.existsSync(resolved)) broken.push(`${path.relative(root, file)} -> ${match[1]}`);
    }
  }
  assert.deepEqual(broken, [], `broken Markdown links:\n${broken.join('\n')}`);
}

console.log('SiteWrap self-test\n');

check('required repository files exist', () => {
  assertFiles([
    'README.md',
    'ARCHITECTURE.md',
    'SKILL.md',
    'skill.manifest.json',
    'CHANGELOG.md',
    'SECURITY.md',
    'CONTRIBUTING.md',
    'package.json',
    'references/01-recon-playbook.md',
    'templates/wrapper-spec.example.json',
    'scripts/validate-wrapper-spec.mjs',
    'evals/cases.json',
    'examples/case-study-internal-system.md'
  ]);
});

check('JSON assets parse', () => {
  readJson('package.json');
  readJson('skill.manifest.json');
  readJson('evals/cases.json');
  readJson('templates/wrapper-spec.example.json');
  readJson('tests/fixtures/wrapper-spec.valid.json');
});

check('version/name consistency', () => {
  const pkg = readJson('package.json');
  const manifest = readJson('skill.manifest.json');
  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  assert.equal(pkg.version, '1.1.0');
  assert.equal(manifest.version, '1.1.0');
  assert.equal(manifest.name, 'sitewrap');
  assert.match(skill, /^---\n[\s\S]*?name: sitewrap/m);
  assert.match(skill, /version: "1\.1\.0"/);
});

check('valid wrapper spec passes', () => {
  const result = runNode('scripts/validate-wrapper-spec.mjs', ['tests/fixtures/wrapper-spec.valid.json']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /PASS/);
});

check('untrusted download origin is rejected', () => {
  const result = runNode('scripts/validate-wrapper-spec.mjs', ['tests/fixtures/wrapper-spec.invalid.json']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /download origin must also be a trusted origin/);
});

check('secure Electron fixture passes audit', () => {
  const result = runNode('scripts/audit-electron-security.mjs', ['tests/fixtures/secure-src']);
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

check('insecure Electron fixture fails audit', () => {
  const result = runNode('scripts/audit-electron-security.mjs', ['tests/fixtures/insecure-src']);
  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /nodeIntegration must be false/);
});

check('document initialization produces the full starter pack', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sitewrap-init-'));
  try {
    const result = runNode('scripts/init-wrapper-docs.mjs', [
      '--output', tmp,
      '--app-name', 'FixtureApp',
      '--display-name', 'Fixture App',
      '--url', 'https://fixture.example.com'
    ]);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    for (const file of ['recon.md', 'wrapper-spec.md', 'wrapper-spec.json', 'security.md', 'acceptance.md', 'ai-build-prompt.md']) {
      assert.ok(fs.existsSync(path.join(tmp, file)), `missing ${file}`);
    }
    const spec = JSON.parse(fs.readFileSync(path.join(tmp, 'wrapper-spec.json'), 'utf8'));
    assert.equal(spec.app.name, 'FixtureApp');
    assert.equal(spec.app.displayName, 'Fixture App');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

check('URL-only initialization generates safe defaults', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sitewrap-url-'));
  try {
    const result = runNode('scripts/init-wrapper-docs.mjs', ['https://demo.example.com/app', '--output', tmp]);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const spec = JSON.parse(fs.readFileSync(path.join(tmp, 'wrapper-spec.json'), 'utf8'));
    assert.equal(spec.target.baseUrl, 'https://demo.example.com');
    assert.equal(spec.target.startPath, '/app');
    assert.equal(spec.target.trustedOrigins[0], 'https://demo.example.com');
    assert.equal(spec.app.name.length > 0, true);
    assert.equal(spec.auth, undefined);
    assert.deepEqual(spec.workspace.directories, [
      '01_Documents', '02_Spreadsheets', '03_Presentations', '04_Images',
      '05_Audio_Video', '06_Archives', '07_Uploads', '08_Other'
    ]);
    assert.equal(spec.downloads.metadataMode, 'filename');
    assert.equal(spec.beautification.mode, 'off');
    assert.equal(spec.packaging.signed.macos, false);
    assert.equal(spec.packaging.signed.windows, false);
    assert.ok(fs.existsSync(path.join(tmp, 'recon.md')));
    assert.ok(fs.existsSync(path.join(tmp, 'wrapper-spec.md')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

check('release checksum checker accepts a valid unsigned fixture', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sitewrap-release-'));
  try {
    const dmg = path.join(tmp, 'Fixture-1.1.0-unsigned.dmg');
    const exe = path.join(tmp, 'Fixture-Setup-1.1.0-unsigned.exe');
    fs.writeFileSync(dmg, 'fixture-dmg');
    fs.writeFileSync(exe, 'fixture-exe');
    const lines = [dmg, exe].map((file) => {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
      return `${hash}  ${path.basename(file)}`;
    });
    fs.writeFileSync(path.join(tmp, 'SHA256SUMS.txt'), lines.join('\n') + '\n');
    const result = runNode('scripts/check-release-assets.mjs', ['--release', tmp]);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /PASS/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

check('release checksum checker rejects a mismatch', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sitewrap-release-bad-'));
  try {
    fs.writeFileSync(path.join(tmp, 'Fixture-unsigned.dmg'), 'fixture');
    fs.writeFileSync(
      path.join(tmp, 'SHA256SUMS.txt'),
      '0000000000000000000000000000000000000000000000000000000000000000  Fixture-unsigned.dmg\n'
    );
    const result = runNode('scripts/check-release-assets.mjs', ['--release', tmp]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /checksum mismatch/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

check('eval case inventory is present', () => {
  const evals = readJson('evals/cases.json');
  assert.ok(Array.isArray(evals.cases));
  assert.ok(evals.cases.length >= 10);
  assert.ok(evals.cases.some((item) => item.category === 'safety'));
  assert.ok(evals.cases.some((item) => item.category === 'negative'));
});

check('Markdown relative links resolve', markdownLinks);

check('no secret-like credentials are committed', () => {
  const patterns = [
    /sk-[A-Za-z0-9]{24,}/g,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /(?:password|passwd|pwd)\s*[:=]\s*['"][^'"]{8,}['"]/i
  ];
  const offenders = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(md|json|mjs|ts|js|yml|yaml|html|css)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8');
        for (const pattern of patterns) {
          pattern.lastIndex = 0;
          if (pattern.test(text)) offenders.push(path.relative(root, full));
        }
      }
    }
  };
  walk(root);
  assert.deepEqual([...new Set(offenders)], []);
});

const failed = checks.filter((item) => !item.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed.`);
if (failed.length) process.exit(1);
