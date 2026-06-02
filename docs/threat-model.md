# Threat Model

This document describes the security threats that gha-guard aims to detect and
mitigate. It is intended for contributors, rule authors, and security researchers
who want to understand the assumptions and scope of the tool.

---

## 1. Malicious Pull Request

**Threat**: An attacker submits a pull request that modifies `.github/workflows/`
to introduce dangerous triggers (`pull_request_target`), exfiltrate secrets, or
execute arbitrary code in a privileged CI context.

**Impact**: Code execution with access to repository secrets, ability to push
to protected branches, or compromise of the CI/CD pipeline.

**Detected by**:
- GHA001 — `pull_request_target` with untrusted checkout
- GHA002 — Overly broad `GITHUB_TOKEN` permissions

**Mitigation**: Use `pull_request` (not `pull_request_target`) for workflows
that build or test untrusted code. Always declare least-privilege permissions.

---

## 2. Compromised Third-Party Action

**Threat**: A third-party GitHub Action is compromised by its maintainer (or an
attacker who gains access to the action's repository). A malicious update
published under an existing tag silently affects all downstream workflows.

**Impact**: Arbitrary code execution in all workflows that reference the
compromised action, with access to the workflow's `GITHUB_TOKEN` and secrets.

**Detected by**:
- GHA003 — Third-party action not pinned to commit SHA

**Mitigation**: Pin third-party actions to full-length commit SHAs. Use tools
like Dependabot or Renovate with pinning enabled to automate version management.

---

## 3. Overly Permissive GITHUB_TOKEN

**Threat**: A workflow that does not declare `permissions` (or declares
`permissions: write-all`) grants every step full read/write access to repository
contents, issues, pull requests, and deployments via the automatically-provisioned
`GITHUB_TOKEN`.

**Impact**: A single compromised step (from a vulnerable action, malicious
dependency, or injection attack) can:
- Push to protected branches
- Modify or delete releases
- Approve and merge pull requests
- Exfiltrate source code

**Detected by**:
- GHA002 — Overly broad `GITHUB_TOKEN` permissions

**Mitigation**: Declare `permissions: {}` or minimal scoped permissions at the
workflow level. Use job-level overrides only when specific jobs need additional
scopes.

---

## 4. Secret Leakage

**Threat**: Secrets (API tokens, deploy keys, signing keys) are printed to
workflow logs through `echo`, `printf`, error messages, or verbose command output.

**Impact**: Anyone with read access to the repository (public repos grant this by
default) can extract secrets from workflow logs and use them to access external
services, escalate privileges, or impersonate the project.

**Detected by**:
- GHA005 — Secret exposure in logs

**Mitigation**: Never print, echo, or encode secret values. GitHub Actions
automatically masks secrets when referenced as `${{ secrets.NAME }}`, but this
protection is bypassed when secrets are assigned to environment variables and then
printed. Use `::add-mask::` for dynamic secrets.

---

## 5. Command Injection via Untrusted GitHub Context

**Threat**: GitHub context values (`github.event.pull_request.title`,
`github.head_ref`, etc.) are controlled by external actors. These values are
interpolated directly into shell `run:` commands without sanitization, enabling
classic command injection attacks.

**Impact**: Arbitrary shell command execution in the workflow's context, with
access to the `GITHUB_TOKEN` and all secrets available to the job.

**Detected by**:
- GHA006 — Untrusted input injection

**Mitigation**: Use environment variables as an intermediate step (GitHub Actions
sanitizes values during env-var injection). Avoid constructing shell commands
from untrusted context values.

---

## Scope and Limitations

gha-guard is a **static analysis tool**. It analyzes workflow YAML files without
executing them. This means:

- **In scope**: Patterns detectable from workflow definitions (YAML structure,
  `run:` script content, action references, permission declarations).
- **Out of scope**: Runtime behavior, dynamically-generated workflows, actions
  that execute scripts from a remote URL at runtime, vulnerabilities in the
  GitHub Actions platform itself.

gha-guard complements — but does not replace — tools like [OpenSSF Scorecard](https://securityscorecards.dev/),
[StepSecurity](https://www.stepsecurity.io/), and [Zizmor](https://github.com/woodruffw/zizmor).
