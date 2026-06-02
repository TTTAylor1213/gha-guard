# Roadmap

This document outlines the planned evolution of gha-guard.

---

## v0.1.0 — CLI MVP ✅ (In Progress)

- [x] Project skeleton: TypeScript + pnpm + tsup + vitest
- [x] CLI with Commander (`scan`, `--format`, `--fail-on`)
- [x] Text and JSON report formatters
- [x] Security scoring (0–100)
- [x] Workflow file discovery (`.github/workflows/*.yml|yaml`)
- [x] YAML parsing
- [x] GitHub Actions CI (lint + test + build, minimal permissions)
- [ ] 6 security rules (GHA001–GHA006)
- [ ] Test fixtures (vulnerable + secure)
- [ ] Issue and PR templates

## v0.2.0 — Enhanced Scanning

- Caching for faster re-scans
- Better error reporting for unparseable YAML
- Line-number precision improvements
- `.github` directory structure validation

## v0.3.0 — Rule Engine Improvements

- Rule severity customization via config file (`.gha-guard.yaml`)
- Rule exclusion / allowlisting
- Custom rule support (user-defined regex-based rules)

## v1.0.0 — GitHub Action Mode

- Official `gha-guard/action` on the GitHub Marketplace
- Run as a GitHub Action on `pull_request` events
- Annotate PR diffs with findings
- Configurable `fail-on` threshold for CI enforcement

## v1.1.0 — PR Comment Mode

- Post findings as inline PR review comments
- Summary comment with score and top-N findings
- Link to rule documentation for each finding

## v1.2.0 — SARIF Output

- [SARIF](https://docs.github.com/en/code-security/code-scanning/integrating-with-code-scanning/sarif-support-for-code-scanning) output format
- Native GitHub Code Scanning integration
- Per-finding rule ID → CWE mapping where applicable

## v1.3.0 — Autofix Suggestions

- Automatic fix generation for low-hanging issues (e.g., pin actions to SHA)
- Dry-run mode showing what would be fixed
- Interactive fix mode

## v2.0.0 — Supply Chain Integration

- **OpenSSF Scorecard complement**: Export findings in a format Scorecard can consume
- **SLSA compliance checks**: Verify workflows meet SLSA Level 1–3 requirements
- **SBOM integration**: Detect workflows that consume untrusted build artifacts
- **Release security checklist**: Pre-release audit that blocks publishing if
  high-severity findings exist

## Future Ideas

- **Workflow template scanning**: Scan repository workflow templates (`.github/workflow-templates/`)
- **Organization-wide reporting**: Aggregate results across multiple repositories
- **Historical trend tracking**: Track security score over time
- **Pre-commit hook**: Run gha-guard as a pre-commit hook to catch issues before they reach CI
