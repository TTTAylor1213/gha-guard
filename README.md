<!-- markdownlint-disable MD033 MD041 -->
<p align="center">
  <h1 align="center">🛡️ gha-guard</h1>
  <p align="center">
    <strong>GitHub Actions security auditor for open-source maintainers.</strong>
  </p>
  <p align="center">
    Detects supply chain risks, overly broad permissions, dangerous triggers,
    secret leaks, and untrusted input injection in CI/CD workflows.
  </p>
</p>

---

## Why gha-guard?

GitHub Actions workflows are powerful, but they're also a vector for
supply-chain attacks, credential leaks, and CI/CD misconfigurations.
A single `pull_request_target` with an unsafe checkout can expose
your entire repository to malicious pull requests.

**gha-guard** scans your `.github/workflows/` and catches these issues
before they become incidents. It runs locally in your terminal, in CI,
or as a future GitHub Action on every PR.

## Installation

```bash
npx gha-guard scan .
```

Or install globally:

```bash
pnpm add -g gha-guard
# or
npm install -g gha-guard
```

## Usage

```bash
# Scan the current directory
gha-guard scan .

# Scan a specific repository
gha-guard scan ./my-repo

# Text output (default)
gha-guard scan . --format text

# JSON output
gha-guard scan . --format json

# Fail on high-severity findings
gha-guard scan . --fail-on high

# Fail on any finding
gha-guard scan . --fail-on low
```

### Example output

```text
GHA Guard Security Report

Repository: .
Score: 72/100

High:
  - .github/workflows/ci.yml: uses pull_request_target with checkout of untrusted code.
    Fix: Prefer pull_request, or avoid checking out untrusted head refs.

Medium:
  - .github/workflows/ci.yml: third-party action is not pinned to a commit SHA.
    Fix: Pin third-party actions to a full-length commit SHA.

Low:
  - .github/workflows/ci.yml: workflow does not declare top-level permissions.
    Fix: Add least-privilege permissions, for example permissions: contents: read.

Summary: 3 finding(s) — 1 high, 1 medium, 1 low
```

## Security Rules

| ID | Rule | Severity |
|----|------|----------|
| GHA001 | `pull_request_target` + untrusted checkout | High |
| GHA002 | Overly broad `GITHUB_TOKEN` permissions | Low–High |
| GHA003 | Third-party action not pinned to commit SHA | Medium |
| GHA004 | Dangerous shell pipe (`curl \| bash`) | Medium/High |
| GHA005 | Secret exposure in logs | High |
| GHA006 | Untrusted input injection | Medium/High |

See [docs/rules.md](docs/rules.md) for detailed explanations and remediation examples.

## GitHub Action Integration (planned)

```yaml
# Future: run gha-guard as a GitHub Action on every PR
- name: Security Audit
  uses: gha-guard/action@v1
  with:
    fail-on: high
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, testing, and
how to add new security rules.

## Security disclosures

See [SECURITY.md](SECURITY.md) for how to report vulnerabilities.

## License

[Apache-2.0](LICENSE)
