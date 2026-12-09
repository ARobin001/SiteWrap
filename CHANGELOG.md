# Changelog

## 1.1.0 — 2026-12-09

- Added URL-first flow: only a URL is required; AI generates safe defaults and continues without authorization proof or questionnaires.
- Removed the authorization gate and authorization fields from the wrapper-spec contract.
- Added automatic defaults for app name, appId, generic workspace, download fallback, neutral icon, and unsigned RC.
- Added positional URL support to `init-wrapper-docs`.
- Reworked eval cases for URL-first triggering, no-questionnaire behavior, and abuse boundaries.
- Updated README/architecture, references, templates, and case study for URL-first delivery.

## 1.0.0 — 2026-12-09

- Initial skill architecture.
- Added stage-gated workflow: URL intake, safety screen, recon, wrapper spec, security baseline, workspace/download, desktop shell, optional beautification, packaging, acceptance.
- Added professional README architecture map.
- Added references for recon, security, desktop shell, download/workspace, beautification, packaging, acceptance, anti-patterns.
- Added recon/spec/security/acceptance/AI-prompt templates and JSON spec example.
- Added scripts:
  - `init-wrapper-docs.mjs`
  - `validate-wrapper-spec.mjs`
  - `audit-electron-security.mjs`
  - `check-release-assets.mjs`
- Added behavior eval cases and a sanitized internal-system case study.
