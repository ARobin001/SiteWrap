#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const releaseIndex = args.indexOf('--release');
const releaseDir = path.resolve(
  releaseIndex >= 0 && args[releaseIndex + 1] ? args[releaseIndex + 1] : 'release'
);

if (!fs.existsSync(releaseDir)) {
  console.error(`FAIL: release directory not found: ${releaseDir}`);
  process.exit(2);
}

const entries = fs.readdirSync(releaseDir, { withFileTypes: true });
const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
const artifacts = files.filter((name) => /\.(dmg|exe|zip|pkg|appimage)$/i.test(name));
const checksumFiles = files.filter((name) => /^SHA256SUMS.*\.txt$/i.test(name));
const errors = [];
const warnings = [];

if (artifacts.length === 0) errors.push('no installer/archive artifacts found');
if (checksumFiles.length === 0) errors.push('no SHA256SUMS*.txt checksum file found');

for (const name of checksumFiles) {
  const checksumPath = path.join(releaseDir, name);
  const lines = fs.readFileSync(checksumPath, 'utf8').split(/\r?\n/);
  let verified = 0;
  for (const line of lines) {
    const match = line.match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
    if (!match) continue;
    const expected = match[1].toLowerCase();
    const file = match[2].trim();
    const target = path.join(releaseDir, path.basename(file));
    if (!fs.existsSync(target)) {
      errors.push(`${name}: missing file ${file}`);
      continue;
    }
    const actual = crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex');
    if (actual !== expected) errors.push(`${name}: checksum mismatch for ${file}`);
    else verified += 1;
  }
  if (verified === 0) errors.push(`${name}: no verifiable checksum entries`);
}

const unsignedLike = artifacts.filter((name) => /(unsigned|internal|rc|beta)/i.test(name));
if (unsignedLike.length > 0) {
  warnings.push(
    'unsigned/RC artifacts detected; documentation must not call them a signed production release.'
  );
}
const buildInfo = path.join(releaseDir, 'BUILD-INFO.txt');
if (fs.existsSync(buildInfo) && /UNSIGNED|未签名/i.test(fs.readFileSync(buildInfo, 'utf8'))) {
  warnings.push('BUILD-INFO explicitly marks unsigned artifacts.');
}

for (const warning of warnings) console.warn(`WARN: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  console.error(`\nFAIL (${errors.length} error(s), ${warnings.length} warning(s))`);
  process.exit(1);
}
console.log(
  `PASS: ${artifacts.length} artifact(s), ${checksumFiles.length} checksum file(s), all checksums verified.`
);
