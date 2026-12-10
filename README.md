<div align="center">

<img src="assets/sitewrap-banner.svg" alt="SiteWrap — URL in. Desktop app out." width="100%">

<br>
<br>

# SiteWrap

**URL in. Desktop app out.**

给一个网址，交付一个安全、可安装、可美化的桌面客户端。

<br>

<a href="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml">
  <img src="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml/badge.svg?branch=main" alt="Validate">
</a>
<img src="https://img.shields.io/badge/version-1.1.0-171411?style=flat-square" alt="v1.1.0">
<img src="https://img.shields.io/badge/status-private_preview-c68a2d?style=flat-square" alt="Private preview">
<img src="https://img.shields.io/badge/mode-URL--first-ea4436?style=flat-square" alt="URL-first">
<img src="https://img.shields.io/badge/stack-Electron_%7C_TypeScript_%7C_Forge-171411?style=flat-square" alt="Electron, TypeScript, Forge">

</div>

<br>

> **No questionnaires. No passwords. No authorization paperwork.**  
> The user provides a URL. The AI handles recon, defaults, security, desktop shell, packaging, and acceptance.

```text
/sitewrap https://example.com
```

<br>

## Quickstart

```bash
git clone https://github.com/ARobin001/SiteWrap.git ~/.claude/skills/sitewrap
```

Then, inside Claude:

```text
/sitewrap https://your-app.com
```

That's the whole onboarding.

<br>

## How it works

<table>
<tr>
<td width="33%" valign="top">

**01 · Recon**

The AI opens the URL, reads the login flow, trusted origins, download behavior, permissions, and visual signals.

</td>
<td width="33%" valign="top">

**02 · Wrap**

It generates the Electron security skeleton, native desktop shell, settings, download archive, workspace, and error states.

</td>
<td width="33%" valign="top">

**03 · Ship**

It packages DMG / NSIS installers, runs the acceptance matrix, and honestly labels any unsigned RC.

</td>
</tr>
</table>

<br>

## What you get

| | |
|---|---|
| **Desktop shell** | Native window, app icon, menu, shortcuts, single instance, window memory, notifications. |
| **Local workspace** | Document-root workspace, generic type folders, configurable path, disk/permission checks. |
| **Download archive** | Intercepts only user-initiated downloads; progress, retry, open, reveal, save-as, no silent overwrite. |
| **Account isolation** | Stable account identifiers, per-account download history, clean logout/switch behavior. |
| **Security** | `contextIsolation`, `sandbox`, `webSecurity`, strict navigation, minimal IPC, TLS verification. |
| **Real packaging** | Electron Forge, macOS DMG, Windows NSIS, SHA-256, checksums, release notes. |
| **Beautification** | Polished native surfaces by default; optional opt-in CSS layer that can be disabled or rolled back. |

<br>

## Designed for AI execution

SiteWrap is not a pile of prompts. It is a **stage-gated skill** with:

- 8 execution gates
- 8 professional references
- 6 project templates
- 4 validation tools
- 13 behavior and safety eval cases
- 14 self-tests
- Sanitized case study
- CI on every push

Every run leaves an audit trail:

```text
docs/wrapper/
├── recon.md
├── wrapper-spec.md
├── wrapper-spec.json
├── security.md
└── acceptance.md
```

<br>

## Safe by default

URL-first does not mean careless.

**Never**:

- bypass login, paywalls, DRM, CAPTCHA, or access controls
- collect passwords, cookies, tokens, or private data
- impersonate a third-party official product
- bulk-scrape or clone an entire site
- mark a half-finished download as saved
- call an unsigned build a signed production release
- substitute macOS test results for Windows real-machine acceptance

**Always**:

- load the real login page and let the user sign in
- keep the renderer sandboxed
- validate every local path and IPC sender
- verify file size before reporting “saved”
- fail loudly on disk, permission, or network errors
- generate the wrapper spec as a reviewable artifact

<br>

## Sensible defaults

No form required. The first run generates:

```text
App name      page title → domain fallback
App ID        com.sitewrap.<host>
Icon          neutral SiteWrap mark (supplied logo optional)
Mode          Light wrapper — no remote UI rewrite
Workspace     Documents/<AppName>/ + type folders
Downloads     user-initiated only; extension fallback
Styling       native shell; remote CSS disabled by default
Signing       none → unsigned RC
Platforms     current host first; cross-build when possible
```

See [`templates/wrapper-spec.example.json`](templates/wrapper-spec.example.json) for the complete contract.

<br>

## Before / after

```text
Before                          After
─────────────────────────────   ────────────────────────────────
browser tab + bookmarks    →    installable desktop app
downloads scattered        →    workspace + typed archive
no offline/error state     →    native offline and error pages
no app identity            →    icon, menu, shortcuts, notifications
manual packaging           →    Forge + DMG / NSIS + checksums
```

<br>

## Repository

```text
SiteWrap/
├── SKILL.md              # agent entrypoint + gates
├── ARCHITECTURE.md       # skill architecture
├── references/           # recon, security, shell, downloads, beauty, packaging
├── templates/            # recon, spec, security, acceptance, AI prompt
├── scripts/              # init, validate, audit, release checks
├── evals/                # behavior and safety cases
├── examples/             # sanitized internal-system case study
├── tests/                # self-tests and fixtures
└── assets/
```

<br>

## Documentation

- [Skill workflow & gates](SKILL.md)
- [Skill architecture](ARCHITECTURE.md)
- [Recon playbook](references/01-recon-playbook.md)
- [Electron security baseline](references/02-security-baseline.md)
- [Desktop shell specification](references/03-desktop-shell.md)
- [Download & workspace contract](references/04-download-workspace.md)
- [Beautification policy](references/05-beautification-layer.md)
- [Packaging & release](references/06-packaging-release.md)
- [Acceptance matrix](references/07-acceptance-matrix.md)
- [Anti-patterns](references/08-anti-patterns.md)

<br>

## Status

`v1.1.0 · private preview · Node 22`

SiteWrap has been exercised on an internal business system. The repository contains no customer data, production credentials, or model keys. Signing credentials are intentionally not stored here.

<br>

## License

Private preview. **All rights reserved** until an explicit license is added.  
Do not redistribute third-party branded wrappers without the rights to do so.

<div align="center">
<br>
<sub>Built for the moment when a URL should be an app.</sub>
</div>
