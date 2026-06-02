# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**gha-guard** — GitHub Actions 安全审计 CLI 工具，面向开源维护者。扫描 `.github/workflows/*.yml` / `*.yaml`，检测 CI/CD 工作流中的供应链风险、权限过度、危险触发器、密钥泄露和不可信输入注入。

- 本地 CLI 工具 + 可复用扫描核心库，不做 Web UI、不引入数据库、不调用外部 API
- 目标用途：本地开发时扫描 + 未来 GitHub Action / PR review 集成
- License：Apache-2.0

## 技术栈

| 类别 | 选择 |
|------|------|
| 语言 | TypeScript |
| 运行时 | Node.js >= 20 |
| 包管理 | pnpm |
| 构建 | tsup |
| 测试 | vitest |
| CLI 框架 | commander 或 cac |
| YAML 解析 | yaml (js-yaml) |
| Lint/格式化 | eslint + prettier |

## 常用命令

```bash
pnpm install          # 安装依赖
pnpm build            # 构建产物
pnpm test             # 运行测试
pnpm lint             # 运行 ESLint
pnpm dev -- scan .    # 开发模式扫描当前目录
```

## 架构设计

### 分层结构

```
src/
├── cli.ts              # CLI 入口，定义命令和参数（scan, --format, --fail-on）
├── index.ts            # 库入口，对外导出扫描函数
├── scanner/            # 扫描引擎
│   ├── scanRepository.ts  # 遍历仓库找 workflow 文件 → 逐文件调用 scanWorkflow
│   ├── scanWorkflow.ts    # 解析单个 YAML → 逐规则检查 → 汇总 Finding[]
│   └── types.ts           # Rule, RuleContext, Finding, Severity 类型定义
├── rules/              # 安全规则（每条规则单独文件）
│   ├── index.ts           # 规则注册表，导出 Rule[]
│   ├── pullRequestTargetCheckout.ts  # GHA001
│   ├── excessivePermissions.ts       # GHA002
│   ├── unpinnedActions.ts            # GHA003
│   ├── dangerousShellPipe.ts         # GHA004
│   ├── secretExposure.ts             # GHA005
│   └── untrustedInputInjection.ts    # GHA006
├── report/             # 输出格式化
│   ├── formatText.ts      # 人类可读文本输出
│   ├── formatJson.ts      # JSON 结构化输出
│   └── score.ts           # 安全评分算法（0-100）
└── utils/              # 工具函数
    ├── findWorkflowFiles.ts  # 递归查找 .github/workflows/*.yml|.yaml
    └── parseYaml.ts          # YAML 解析封装
```

### 核心接口

```ts
interface Rule {
  id: string;           // e.g. "GHA001"
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  check(context: RuleContext): Finding[];
}

interface RuleContext {
  workflow: any;                   // 解析后的 YAML AST
  filePath: string;                // 相对仓库根的路径
  repositoryRoot: string;          // 仓库绝对路径
}

interface Finding {
  ruleId: string;
  severity: 'low' | 'medium' | 'high';
  file: string;
  line?: number;
  message: string;
  recommendation: string;
}
```

### 数据流

```
CLI 参数 → scanRepository() → findWorkflowFiles() → 逐个文件:
  readFile → parseYaml() → scanWorkflow() → rules[].check() → Finding[]
→ report/formatText | formatJson → stdout
```

### 规则系统

规则通过 `src/rules/index.ts` 注册，添加新规则只需：
1. 在 `src/rules/` 下新建文件，实现 `Rule` 接口
2. 在 `index.ts` 中导出

## 当前安全规则（MVP）

| ID | 规则 | 严重度 |
|----|------|--------|
| GHA001 | `pull_request_target` + checkout 不可信代码 | high |
| GHA002 | `GITHUB_TOKEN` 权限过宽 / 未声明 | low–high |
| GHA003 | 第三方 Action 未固定到 commit SHA | medium |
| GHA004 | 危险 shell 管道 (`curl\|bash` 等) | medium/high |
| GHA005 | `secrets` 暴露到日志 | high |
| GHA006 | 不可信输入注入 (`github.event.*` 拼接) | medium/high |

## CLI 接口

```bash
gha-guard scan <path>              # 扫描目录（默认 format=text）
gha-guard scan <path> --format json  # JSON 输出
gha-guard scan <path> --fail-on high # high 风险时 exit code ≠ 0
```

## 测试策略

- 测试目录：`tests/`，用 vitest
- Fixture 目录：`tests/fixtures/vulnerable/` 和 `tests/fixtures/secure/`
- 每条规则至少一个命中测试；secure fixture 不应产生 high 风险
- 需覆盖：YAML 解析、workflow 文件发现、JSON 输出结构、`--fail-on` 退出码

## 文档结构

- `docs/rules.md` — 每条规则的详细说明（风险原因、不安全示例、修复示例、误报说明）
- `docs/threat-model.md` — 威胁模型（恶意 PR、被攻陷的第三方 action、token 泄露、命令注入等）
- `docs/roadmap.md` — 路线图（GitHub Action 模式、PR comment、SARIF、autofix 等）
- `SECURITY.md` — 安全漏洞报告流程
- `CONTRIBUTING.md` — 开发、测试、提交规则指南
- `CHANGELOG.md` — 版本历史

## 实现原则

- **本项目是 GitHub Actions security auditor for open-source maintainers**
- **技术栈为 TypeScript + Node.js >= 20 + pnpm**
- **第一阶段只做 CLI MVP，不做 Web UI、不做 SaaS、不引入数据库**
- **所有核心逻辑必须可测试**
- **每次修改后优先运行 lint、test、build**
- **不要扩大任务范围，不要实现无关功能**
- **规则系统要可扩展**
- **重点体现开源维护者工具、安全、CI/CD、供应链安全**
- 最小可行修改，不过度设计
- CI 本身遵循最小权限原则（`permissions: contents: read`）
- 代码清晰，便于后续添加规则
- 文档面向正式开源项目，而非临时 demo

## 开发流程

每次修改代码后必须按顺序执行：

```bash
pnpm lint          # ESLint 检查
pnpm test          # vitest 测试
pnpm build         # tsup 构建
pnpm dev -- --help # 确认 CLI 可运行
```

## 任务范围边界

- ✅ 实现：CLI 扫描、安全规则、报告输出、测试、CI
- ❌ 不做：Web UI、SaaS 服务、数据库、外部 API 调用、登录/用户系统
