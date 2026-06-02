# Security Rules

This document describes every security rule implemented (or planned) in gha-guard.

---

## GHA001 — pull_request_target + Untrusted Checkout

- **Severity**: High
- **Status**: Planned

### Risk

`pull_request_target` runs in the context of the target repository with access to
secrets. When combined with `actions/checkout` of the PR head ref, an attacker
can execute arbitrary code in a privileged context, compromising the repository
and its secrets.

### Unsafe Example

```yaml
on:
  pull_request_target:
    types: [opened]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm run build
```

### Recommended Fix

Use `pull_request` instead of `pull_request_target` when you need to build or
test untrusted code. If you must use `pull_request_target`, never check out the
PR head ref — check out the base ref only.

```yaml
on:
  pull_request:
    types: [opened]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run build
```

### False Positives

- Using `pull_request_target` with `actions/checkout` that does **not** reference
  untrusted head refs is safe. The rule should only flag explicit head ref usage.

---

## GHA002 — Overly Broad GITHUB_TOKEN Permissions

- **Severity**: Low / Medium / High (context-dependent)
- **Status**: Planned

### Risk

The `GITHUB_TOKEN` is automatically provisioned to every workflow job. If a
workflow declares `permissions: write-all` or omits `permissions` entirely
(which defaults to write-all for most scopes), a compromised workflow step can
read repository contents, push to protected branches, or modify issues and PRs.

### Unsafe Example

```yaml
name: CI
on: push
# No permissions declared — defaults to write-all for most scopes

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm test
```

### Recommended Fix

Always declare least-privilege permissions at the top level:

```yaml
name: CI
on: push

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm test
```

### Severity Guidance

| Condition | Severity |
|-----------|----------|
| `permissions: write-all` | High |
| Missing top-level `permissions` | Low |
| Job-level write permissions exceeding top-level | Medium |

---

## GHA003 — Third-Party Action Not Pinned to Commit SHA

- **Severity**: Medium
- **Status**: Planned

### Risk

Git tags and branches are mutable — an attacker who compromises a third-party
action repository can push a malicious commit to a tag (e.g., `v2`) and
silently compromise every workflow that references that tag.

### Unsafe Example

```yaml
steps:
  - uses: some-org/some-action@v1   # tag — mutable
  - uses: some-org/some-action@main # branch — even more dangerous
```

### Recommended Fix

Pin third-party actions to a full-length commit SHA:

```yaml
steps:
  - uses: some-org/some-action@a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0
```

Use tools like [StepSecurity](https://app.stepsecurity.io/) or [Renovate](https://docs.renovatebot.com/)
to automate pinning.

### False Positives

- Official GitHub `actions/*` actions (e.g., `actions/checkout@v4`) using version
  tags are considered low-risk and should only emit a `low` advisory, not `medium`.
- Docker actions (`docker://...`) and local actions (`./path/to/action`) should
  not be flagged.

---

## GHA004 — Dangerous Shell Pipe

- **Severity**: Medium / High
- **Status**: Planned

### Risk

Piping downloaded content directly into a shell interpreter (`curl ... | bash`)
is a classic supply-chain attack vector. If the remote server is compromised or
the connection is intercepted, arbitrary commands execute with the workflow's
privileges.

### Unsafe Example

```yaml
steps:
  - run: curl -sSL https://example.com/install.sh | bash
  - run: wget -qO- https://example.com/script.sh | sh
```

### Recommended Fix

Download the script first, inspect it (or verify a checksum), then execute:

```yaml
steps:
  - run: |
      curl -sSL -o install.sh https://example.com/install.sh
      sha256sum -c install.sh.sha256
      bash install.sh
```

Or use an action that pins the tool to a specific version instead of an inline
install script.

### Severity Guidance

| Condition | Severity |
|-----------|----------|
| `curl ... \| bash` or `curl ... \| sh` | High |
| `wget ... \| bash` or `wget ... \| sh` | Medium |

---

## GHA005 — Secret Exposure

- **Severity**: High
- **Status**: Planned

### Risk

Printing secrets to workflow logs exposes them to anyone with read access to the
repository. GitHub Actions automatically masks secrets in logs when referenced
directly as `${{ secrets.NAME }}`, but secrets can leak through indirect
references (e.g., `echo $MY_SECRET` where `MY_SECRET` is an env var populated
from a secret).

### Unsafe Example

```yaml
steps:
  - run: echo "Token: ${{ secrets.GITHUB_TOKEN }}"
  - run: echo ${{ secrets.NPM_TOKEN }} | base64
  - env:
      KEY: ${{ secrets.AWS_KEY }}
    run: echo "Using key: $KEY"
```

### Recommended Fix

Never print, echo, or encode secrets. Use them only in contexts where they are
consumed directly by a tool (CLI argument, environment variable for a specific command):

```yaml
steps:
  - env:
      NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
    run: npm publish
```

### False Positives

- Referencing a secret in an `env:` block without echoing it is safe.
- Using secret values in non-log-producing commands (e.g., `curl -H "Authorization: Bearer $TOKEN"`)
  is generally safe unless the command output is printed.

---

## GHA006 — Untrusted Input Injection

- **Severity**: Medium / High
- **Status**: Planned

### Risk

GitHub context values like `github.event.pull_request.title`,
`github.event.issue.body`, and `github.head_ref` are controlled by external
actors (PR authors, issue reporters). Using these values directly in shell
commands allows script injection.

### Unsafe Example

```yaml
steps:
  - run: echo "${{ github.event.pull_request.title }}"
  - run: |
      COMMENT="${{ github.event.issue.body }}"
      echo "Processing: $COMMENT"
  - run: git checkout ${{ github.head_ref }}
```

An attacker can craft a PR title like `"; rm -rf /; echo "` and achieve command
execution.

### Recommended Fix

Use an intermediate environment variable to safely pass untrusted data to shell commands:

```yaml
steps:
  - env:
      PR_TITLE: ${{ github.event.pull_request.title }}
    run: echo "$PR_TITLE"
```

GitHub Actions sanitizes environment variable values during injection, preventing
command injection.

### Tracked Context Values

- `github.event.pull_request.title`
- `github.event.pull_request.body`
- `github.event.issue.title`
- `github.event.issue.body`
- `github.head_ref`
- `github.ref_name`

### Severity Guidance

| Condition | Severity |
|-----------|----------|
| Direct interpolation in `run:` script | High |
| Interpolation in env context that is later echoed | Medium |
