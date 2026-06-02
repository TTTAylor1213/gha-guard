/**
 * Single-workflow scanner — runs all rules against one parsed workflow file.
 */

import type { Finding, Rule } from "./types.js";

/**
 * Run all configured rules against a single workflow and return findings.
 */
export function scanWorkflow(
  workflow: Record<string, unknown>,
  filePath: string,
  repositoryRoot: string,
  rules: Rule[],
): Finding[] {
  const findings: Finding[] = [];

  for (const rule of rules) {
    const context = { workflow, filePath, repositoryRoot };
    const result = rule.check(context);
    findings.push(...result);
  }

  return findings;
}
