#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const roots = process.argv.slice(2);
if (roots.length === 0) roots.push('src');

const skippedDirs = new Set([
  'node_modules',
  'dist',
  'out',
  'release',
  '.git',
  'evidence',
  'coverage'
]);
const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html']);

const rules = [
  { severity: 'HIGH', regex: /nodeIntegration\s*:\s*true/g, message: 'nodeIntegration must be false' },
  { severity: 'HIGH', regex: /contextIsolation\s*:\s*false/g, message: 'contextIsolation must be true' },
  { severity: 'HIGH', regex: /sandbox\s*:\s*false/g, message: 'sandbox must be true' },
  { severity: 'HIGH', regex: /webSecurity\s*:\s*false/g, message: 'webSecurity must be true' },
  { severity: 'HIGH', regex: /allowRunningInsecureContent\s*:\s*true/g, message: 'insecure content must not be allowed' },
  { severity: 'HIGH', regex: /webviewTag\s*:\s*true/g, message: 'webviewTag must be false' },
  { severity: 'HIGH', regex: /nodeIntegrationInSubFrames\s*:\s*true/g, message: 'nodeIntegrationInSubFrames must be false' },
  { severity: 'HIGH', regex: /nodeIntegrationInWorker\s*:\s*true/g, message: 'nodeIntegrationInWorker must be false' },
  { severity: 'HIGH', regex: /ignore-certificate-errors/g, message: 'certificate errors must not be ignored' },
  { severity: 'HIGH', regex: /webview\s+[^>]*src=/gi, message: 'unexpected <webview> element' },
  { severity: 'WARN', regex: /setCertificateVerifyProc/g, message: 'review certificate verification override' },
  { severity: 'WARN', regex: /executeJavaScript/g, message: 'review executeJavaScript usage; do not inject remote business logic' },
  { severity: 'WARN', regex: /dangerouslySetInnerHTML/g, message: 'review untrusted HTML injection' },
  { severity: 'INFO', regex: /openExternal\s*\(/g, message: 'verify URL protocol and allowlist before opening externally' }
];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skippedDirs.has(entry.name)) walk(path.join(dir, entry.name), files);
    } else {
      if (extensions.has(path.extname(entry.name))) files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

const files = roots.flatMap((root) => walk(path.resolve(root)));
const findings = [];
for (const file of files) {
  let text;
  try {
    if (fs.statSync(file).size > 2 * 1024 * 1024) continue;
    text = fs.readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  const lines = text.split(/\r?\n/);
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    for (const rule of rules) {
      rule.regex.lastIndex = 0;
      if (!rule.regex.test(line)) continue;
      findings.push({
        severity: rule.severity,
        file: path.relative(process.cwd(), file),
        line: lineIndex + 1,
        message: rule.message,
        excerpt: line.trim().slice(0, 180)
      });
    }
  }
}

const high = findings.filter((finding) => finding.severity === 'HIGH');
const warn = findings.filter((finding) => finding.severity === 'WARN');
const info = findings.filter((finding) => finding.severity === 'INFO');

if (findings.length === 0) {
  console.log(`PASS: scanned ${files.length} file(s); no risky Electron patterns found.`);
  process.exit(0);
}

for (const finding of findings) {
  console.log(
    `${finding.severity} ${finding.file}:${finding.line}  ${finding.message}\n  ${finding.excerpt}`
  );
}
console.log(
  `\nSummary: ${high.length} high, ${warn.length} warning, ${info.length} info across ${files.length} file(s).`
);
process.exit(high.length > 0 ? 1 : 0);
