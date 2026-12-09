# Contributing

SiteWrap is a safety-first workflow. Changes that make wrapping easier at the cost
of security or access-control boundaries will be rejected.

## Before opening a PR

- [ ] The change preserves the URL-first flow and the safety gates.
- [ ] The change does not require an authorization proof/questionnaire for ordinary wrapping.
- [ ] No secrets, customer data, internal paths, or signing material are included.
- [ ] New template/reference links resolve.
- [ ] `npm test` passes locally.
- [ ] New behavior is covered by an eval case when relevant.
- [ ] Version/changelog updated for material changes.

## Validation

```bash
npm test
```

This runs the repository self-test:

- JSON manifests and eval cases
- wrapper spec validator with pass/fail fixtures
- Electron security audit with secure/insecure fixtures
- document initialization
- release asset checksum validation
- Markdown link integrity

## Hard invariants

- Do not add an authorization-proof questionnaire; SiteWrap is URL-first.
- Do not add a mode that disables Electron isolation or TLS verification.
- Do not add credential, cookie, or token harvesting.
- Do not add automatic bulk download of server data.
- Do not add silent overwrite behavior.
- Do not add unlicensed third-party assets.
- Do not weaken the "no signed release without certs" rule.
