# Security Policy

SiteWrap is a URL-first workflow and tooling repository for wrapping websites into desktop clients. It intentionally does not require authorization paperwork, but it must not be used to bypass access controls or impersonate third-party products.
It is not itself a hosted service, but the generated clients can touch sensitive
enterprise systems and local files.

## Reporting

Do not open a public issue containing:

- credentials, cookies, tokens, or API keys
- production URLs with embedded credentials
- customer data or internal screenshots
- signing certificates or private keys

Use GitHub private vulnerability reporting for this repository. If unavailable,
contact the repository owner privately and include a minimal reproducer.

## Security scope

We care about:

- bypassing authentication, paywalls, DRM, or access-control assumptions
- unsound Electron webPreferences or IPC designs
- path traversal, arbitrary file access, or arbitrary command execution
- unsafe download finalization or silent overwrite
- TLS verification bypass
- cross-account local data exposure
- packaging scripts that ship secrets or test artifacts

## Hard rules

- Never commit secrets or certificates.
- Never disable `contextIsolation`, `sandbox`, or `webSecurity` for compatibility.
- Never expose Node or filesystem APIs to remote pages.
- Never claim a signed production release without signing credentials.
- Never add a flow that harvests passwords, cookies, or tokens.
- Never claim Windows or Intel verification without real-machine evidence.
