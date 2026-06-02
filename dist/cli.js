// src/cli.ts
import { Command } from "commander";

// src/scanner/scanRepository.ts
import { readFile } from "fs/promises";
import { resolve } from "path";

// src/utils/findWorkflowFiles.ts
import { readdir, stat } from "fs/promises";
import { join, relative } from "path";
var WORKFLOW_DIR = join(".github", "workflows");
async function findWorkflowFiles(root) {
  const results = [];
  const workflowDir = join(root, WORKFLOW_DIR);
  try {
    await stat(workflowDir);
  } catch {
    return results;
  }
  const entries = await readdir(workflowDir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(workflowDir, entry.name);
    if (entry.isDirectory()) {
      const subFiles = await findWorkflowFilesRecursive(full);
      for (const sf of subFiles) {
        results.push(relative(root, join(workflowDir, sf)));
      }
    } else if (entry.isFile() && /\.(yml|yaml)$/i.test(entry.name)) {
      results.push(relative(root, full));
    }
  }
  return results;
}
async function findWorkflowFilesRecursive(dir) {
  const results = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = await findWorkflowFilesRecursive(full);
      results.push(...sub.map((s) => join(entry.name, s)));
    } else if (entry.isFile() && /\.(yml|yaml)$/i.test(entry.name)) {
      results.push(entry.name);
    }
  }
  return results;
}

// src/utils/parseYaml.ts
import { parse } from "yaml";
function parseYaml(content) {
  if (!content.trim()) return {};
  const result = parse(content);
  if (result === null || result === void 0) return {};
  if (typeof result !== "object") return {};
  return result;
}

// src/scanner/scanWorkflow.ts
function scanWorkflow(workflow, filePath, repositoryRoot, rules2) {
  const findings = [];
  for (const rule of rules2) {
    const context = { workflow, filePath, repositoryRoot };
    const result = rule.check(context);
    findings.push(...result);
  }
  return findings;
}

// src/rules/index.ts
var rules = [];

// src/report/score.ts
var DEDUCTIONS = {
  high: 15,
  medium: 10,
  low: 5
};
function calculateScore(findings) {
  let score = 100;
  for (const f of findings) {
    const deduct = DEDUCTIONS[f.severity] ?? 0;
    score -= deduct;
  }
  return Math.max(0, Math.min(100, score));
}

// src/scanner/scanRepository.ts
async function scanRepository(root) {
  const repositoryRoot = resolve(root);
  const workflowFiles = await findWorkflowFiles(repositoryRoot);
  const allFindings = [];
  for (const filePath of workflowFiles) {
    const fullPath = resolve(repositoryRoot, filePath);
    try {
      const content = await readFile(fullPath, "utf-8");
      const workflow = parseYaml(content);
      const findings = scanWorkflow(workflow, filePath, repositoryRoot, rules);
      allFindings.push(...findings);
    } catch {
    }
  }
  const score = calculateScore(allFindings);
  return {
    repository: root,
    score,
    findings: allFindings
  };
}

// src/report/formatText.ts
function formatFindingsBySeverity(findings, severity) {
  const filtered = findings.filter((f) => f.severity === severity);
  if (filtered.length === 0) return "";
  const lines = [];
  const label = severity.charAt(0).toUpperCase() + severity.slice(1);
  lines.push(`${label}:`);
  for (const f of filtered) {
    const lineInfo = f.line ? `:${f.line}` : "";
    lines.push(`  - ${f.file}${lineInfo}: ${f.message}`);
    lines.push(`    Fix: ${f.recommendation}`);
  }
  lines.push("");
  return lines.join("\n");
}
function formatText(result) {
  const lines = [];
  lines.push("GHA Guard Security Report");
  lines.push("");
  lines.push(`Repository: ${result.repository}`);
  lines.push(`Score: ${result.score}/100`);
  lines.push("");
  if (result.findings.length === 0) {
    lines.push("\u2705 No security issues found.");
    lines.push("");
    return lines.join("\n");
  }
  lines.push(formatFindingsBySeverity(result.findings, "high"));
  lines.push(formatFindingsBySeverity(result.findings, "medium"));
  lines.push(formatFindingsBySeverity(result.findings, "low"));
  const high = result.findings.filter((f) => f.severity === "high").length;
  const medium = result.findings.filter((f) => f.severity === "medium").length;
  const low = result.findings.filter((f) => f.severity === "low").length;
  lines.push(
    `Summary: ${result.findings.length} finding(s) \u2014 ${high} high, ${medium} medium, ${low} low`
  );
  return lines.join("\n");
}

// src/report/formatJson.ts
function formatJson(result) {
  return JSON.stringify(
    {
      score: result.score,
      findings: result.findings.map((f) => ({
        ruleId: f.ruleId,
        severity: f.severity,
        file: f.file,
        line: f.line,
        message: f.message,
        recommendation: f.recommendation
      }))
    },
    null,
    2
  );
}

// src/cli.ts
var program = new Command();
program.name("gha-guard").description("GitHub Actions security auditor for open-source maintainers").version("0.1.0");
program.command("scan").argument("[path]", "Repository path to scan", ".").option("-f, --format <format>", "Output format: text or json", "text").option(
  "--fail-on <severity>",
  "Exit with non-zero if findings at or above this severity exist",
  "none"
).action(async (path, options) => {
  const format = options.format;
  const failOn = options.failOn;
  const result = await scanRepository(path);
  let exitCode = 0;
  if (failOn !== "none") {
    const severities = ["low", "medium", "high"];
    const threshold = severities.indexOf(failOn);
    const hasHigh = result.findings.some((f) => f.severity === "high");
    const hasMedium = result.findings.some((f) => f.severity === "medium");
    const hasLow = result.findings.some((f) => f.severity === "low");
    if (threshold <= 0 && hasLow) exitCode = 1;
    if (threshold <= 1 && hasMedium) exitCode = 1;
    if (threshold <= 2 && hasHigh) exitCode = 1;
  }
  if (format === "json") {
    console.log(formatJson(result));
  } else {
    console.log(formatText(result));
  }
  process.exit(exitCode);
});
program.parse();
//# sourceMappingURL=cli.js.map