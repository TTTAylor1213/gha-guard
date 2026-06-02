# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in gha-guard, please **do not**
open a public issue.

Instead, report it privately by emailing the maintainers. We will
acknowledge your report within 48 hours and provide a detailed response
within 7 days, including an estimated timeline for a fix.

## Scope

This policy covers:
- Security bugs in gha-guard's scanning logic (false negatives for
  known attack patterns)
- Vulnerabilities in gha-guard's own code (CLI, parser, library API)
- Issues in the GitHub Actions CI configuration of this repository

This policy does **not** cover:
- Findings in third-party workflows scanned by gha-guard
- Issues in upstream dependencies not caused by gha-guard's usage of them

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Disclosure Process

1. Reporter submits vulnerability privately.
2. Maintainers acknowledge within 48 hours.
3. Maintainers investigate and validate within 7 days.
4. A fix is developed and tested.
5. A security advisory is published on GitHub, crediting the reporter
   (unless they prefer to remain anonymous).
6. A patch release is issued.

We follow coordinated disclosure and will work with reporters to
ensure issues are addressed responsibly.
