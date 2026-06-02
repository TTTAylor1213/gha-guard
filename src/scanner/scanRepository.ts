/**
 * Repository scanner — finds workflow files and runs all rules against them.
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { findWorkflowFiles } from "../utils/findWorkflowFiles.js";
import { parseYaml } from "../utils/parseYaml.js";
import { scanWorkflow } from "./scanWorkflow.js";
import { rules } from "../rules/index.js";
import { calculateScore } from "../report/score.js";
import type { Finding, ScanResult } from "./types.js";

/**
 * Scan an entire repository directory for workflow security issues.
 *
 * @param root - Path to the repository root (absolute or relative)
 * @returns A ScanResult with all findings and a composite security score.
 */
export async function scanRepository(root: string): Promise<ScanResult> {
  const repositoryRoot = resolve(root);
  const workflowFiles = await findWorkflowFiles(repositoryRoot);
  const allFindings: Finding[] = [];

  for (const filePath of workflowFiles) {
    const fullPath = resolve(repositoryRoot, filePath);
    try {
      const content = await readFile(fullPath, "utf-8");
      const workflow = parseYaml(content);
      const findings = scanWorkflow(workflow, filePath, repositoryRoot, rules);
      allFindings.push(...findings);
    } catch {
      // Skip files that can't be read or parsed — they'll be handled
      // gracefully in a future version with better error reporting.
    }
  }

  const score = calculateScore(allFindings);

  return {
    repository: root,
    score,
    findings: allFindings,
  };
}
