#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/validate-wrapper-spec.mjs <wrapper-spec.json>');
  process.exit(2);
}

let raw;
try {
  raw = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
} catch (error) {
  console.error(`FAIL: cannot read JSON: ${error.message}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0;
const isBool = (value) => typeof value === 'boolean';
const hasIllegalFolderChar = (value) =>
  Array.from(value).some((ch) => {
    const code = ch.codePointAt(0) || 0;
    return code < 32 || code === 127 || '<>:"/\\|?*'.includes(ch);
  });
const safeFolder = (value) =>
  nonEmpty(value) && !hasIllegalFolderChar(value) && !value.includes('..');

const validUrl = (value) => {
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname))
    );
  } catch {
    return false;
  }
};

if (raw.schemaVersion !== '1.0') errors.push('schemaVersion must be "1.0"');
if (!isObject(raw.app)) errors.push('app is required');
if (!isObject(raw.target)) errors.push('target is required');
if (!isObject(raw.authorization)) errors.push('authorization is required');

if (isObject(raw.authorization)) {
  if (raw.authorization.confirmed !== true) {
    errors.push('authorization.confirmed must be true before implementation');
  }
  if (!nonEmpty(raw.authorization.basis)) errors.push('authorization.basis is required');
  if (raw.authorization.brandingAuthorized !== true) {
    errors.push('authorization.brandingAuthorized must be true');
  }
}

if (isObject(raw.app)) {
  if (!nonEmpty(raw.app.name)) errors.push('app.name is required');
  if (!nonEmpty(raw.app.displayName)) errors.push('app.displayName is required');
  if (!nonEmpty(raw.app.appId) || !/^[a-zA-Z0-9.-]+$/.test(raw.app.appId)) {
    errors.push('app.appId must be a valid reverse-domain id');
  }
  if (!isObject(raw.app.branding)) errors.push('app.branding is required');
}

const allowedEnvs = new Set(['production', 'staging', 'local']);
if (isObject(raw.target)) {
  if (!allowedEnvs.has(raw.target.environment)) {
    errors.push('target.environment must be production, staging, or local');
  }
  if (!validUrl(raw.target.baseUrl)) {
    errors.push('target.baseUrl must be HTTPS, or localhost HTTP');
  }
  if (!nonEmpty(raw.target.startPath) || !raw.target.startPath.startsWith('/')) {
    errors.push('target.startPath must start with /');
  }
  if (!Array.isArray(raw.target.trustedOrigins) || raw.target.trustedOrigins.length === 0) {
    errors.push('target.trustedOrigins must be a non-empty array');
  } else {
    for (const origin of raw.target.trustedOrigins) {
      if (!validUrl(origin) || new URL(origin).pathname !== '/') {
        errors.push(`invalid trusted origin: ${origin}`);
      }
      if (origin === '*') errors.push('trustedOrigins must not contain wildcard');
    }
    try {
      const baseOrigin = new URL(raw.target.baseUrl).origin;
      const allowed = raw.target.trustedOrigins.map((entry) => new URL(entry).origin);
      if (!allowed.includes(baseOrigin)) {
        errors.push('target.baseUrl origin must be listed in trustedOrigins');
      }
    } catch {
      // URL errors are reported above.
    }
  }
}

if (!isObject(raw.auth)) {
  errors.push('auth is required');
} else {
  if (!['cookie-session', 'sso', 'oauth', 'none'].includes(raw.auth.type)) {
    errors.push('auth.type is invalid');
  }
  if (!nonEmpty(raw.auth.loginPath) || !raw.auth.loginPath.startsWith('/')) {
    errors.push('auth.loginPath must start with /');
  }
  if (!nonEmpty(raw.auth.probePath) || !raw.auth.probePath.startsWith('/')) {
    errors.push('auth.probePath must start with /');
  }
  if (!nonEmpty(raw.auth.stableAccountIdField)) {
    errors.push('auth.stableAccountIdField is required');
  }
}

if (!isObject(raw.workspace)) {
  errors.push('workspace is required');
} else if (raw.workspace.enabled === true) {
  if (!['documents', 'custom'].includes(raw.workspace.rootMode)) {
    errors.push('workspace.rootMode must be documents or custom');
  }
  if (!safeFolder(raw.workspace.appFolder)) {
    errors.push('workspace.appFolder is missing, unsafe, or contains traversal');
  }
  if (!Array.isArray(raw.workspace.directories) || raw.workspace.directories.length === 0) {
    errors.push('workspace.directories must be non-empty');
  } else {
    const seen = new Set();
    for (const dir of raw.workspace.directories) {
      if (!safeFolder(dir)) errors.push(`unsafe workspace directory: ${dir}`);
      if (seen.has(dir)) errors.push(`duplicate workspace directory: ${dir}`);
      seen.add(dir);
    }
  }
}

if (!isObject(raw.downloads)) {
  errors.push('downloads is required');
} else if (raw.downloads.enabled === true) {
  if (
    !Array.isArray(raw.downloads.allowedOrigins) ||
    raw.downloads.allowedOrigins.length === 0
  ) {
    errors.push('downloads.allowedOrigins must be non-empty');
  }
  if (raw.downloads.overwritePolicy !== 'number') {
    errors.push('downloads.overwritePolicy must be "number" to prevent silent overwrite');
  }
  if (Array.isArray(raw.downloads.allowedOrigins) && Array.isArray(raw.target?.trustedOrigins)) {
    const trusted = raw.target.trustedOrigins.map((entry) => new URL(entry).origin);
    for (const origin of raw.downloads.allowedOrigins) {
      if (!validUrl(origin) || origin === '*') errors.push(`invalid download origin: ${origin}`);
      else if (!trusted.includes(new URL(origin).origin)) {
        errors.push(`download origin must also be a trusted origin: ${origin}`);
      }
    }
  }
  if (!['api', 'none', 'filename'].includes(raw.downloads.metadataMode)) {
    errors.push('downloads.metadataMode must be api, none, or filename');
  }
  if (raw.downloads.autoClassify === true && raw.downloads.metadataMode === 'none') {
    warnings.push(
      'autoClassify is enabled without metadata API; only file-type fallback is safe'
    );
  }
}

if (!isObject(raw.permissions)) {
  errors.push('permissions is required');
} else {
  for (const key of ['microphone', 'camera', 'screen', 'notifications']) {
    if (!isBool(raw.permissions[key])) {
      errors.push(`permissions.${key} must be boolean`);
    }
  }
  if (raw.permissions.camera === true) {
    warnings.push('camera permission requested; require explicit business justification');
  }
  if (raw.permissions.screen === true) {
    warnings.push('screen capture requested; require explicit business justification');
  }
}

if (!isObject(raw.beautification)) {
  errors.push('beautification is required');
} else {
  if (!['off', 'css'].includes(raw.beautification.mode)) {
    errors.push('beautification.mode must be off or css');
  }
  if (raw.beautification.mode === 'css' && !nonEmpty(raw.beautification.themePath)) {
    errors.push('beautification.themePath is required when mode=css');
  }
  if (raw.beautification.toggleable !== true) {
    errors.push('beautification.toggleable must be true');
  }
}

if (!isObject(raw.packaging)) {
  errors.push('packaging is required');
} else {
  if (!Array.isArray(raw.packaging.macosArch) || raw.packaging.macosArch.length === 0) {
    errors.push('packaging.macosArch is required');
  }
  if (!Array.isArray(raw.packaging.windowsArch) || raw.packaging.windowsArch.length === 0) {
    errors.push('packaging.windowsArch is required');
  }
  if (!isObject(raw.packaging.signed)) {
    errors.push('packaging.signed is required');
  } else {
    if (!isBool(raw.packaging.signed.macos)) {
      errors.push('packaging.signed.macos must be boolean');
    }
    if (!isBool(raw.packaging.signed.windows)) {
      errors.push('packaging.signed.windows must be boolean');
    }
    if (!raw.packaging.signed.macos || !raw.packaging.signed.windows) {
      warnings.push(
        'Signing is incomplete; release must be labeled unsigned RC, not a signed production release.'
      );
    }
  }
}

for (const message of warnings) console.warn(`WARN: ${message}`);
if (errors.length) {
  for (const message of errors) console.error(`ERROR: ${message}`);
  console.error(`\nFAIL (${errors.length} error(s), ${warnings.length} warning(s))`);
  process.exit(1);
}
console.log(`PASS (${warnings.length} warning(s))`);
