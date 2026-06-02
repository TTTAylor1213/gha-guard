/**
 * Plain-text report formatter.
 */

import type { ScanResult, Finding } from "../scanner/types.js";

function formatFindingsBySeverity(
  findings: Finding[],
  severity: string,
): string {
  const filtered = findings.filter((f) => f.severity === severity);
  if (filtered.length === 0) return "";

  const lines: string[] = [];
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

/**
 * Format a scan result as a human-readable text report.
 */
export function formatText(result: ScanResult): string {
  const lines: string[] = [];

  lines.push("GHA Guard Security Report");
  lines.push("");
  lines.push(`Repository: ${result.repository}`);
  lines.push(`Score: ${result.score}/100`);
  lines.push("");

  if (result.findings.length === 0) {
    lines.push("✅ No security issues found.");
    lines.push("");
    return lines.join("\n");
  }

  // Group findings by severity (high → medium → low)
  lines.push(formatFindingsBySeverity(result.findings, "high"));
  lines.push(formatFindingsBySeverity(result.findings, "medium"));
  lines.push(formatFindingsBySeverity(result.findings, "low"));

  // Summary
  const high = result.findings.filter((f) => f.severity === "high").length;
  const medium = result.findings.filter((f) => f.severity === "medium").length;
  const low = result.findings.filter((f) => f.severity === "low").length;

  lines.push(
    `Summary: ${result.findings.length} finding(s) — ${high} high, ${medium} medium, ${low} low`,
  );

  return lines.join("\n");
}
