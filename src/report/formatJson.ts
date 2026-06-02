/**
 * JSON report formatter.
 */

import type { ScanResult } from "../scanner/types.js";

/**
 * Format a scan result as a JSON string.
 */
export function formatJson(result: ScanResult): string {
  return JSON.stringify(
    {
      score: result.score,
      findings: result.findings.map((f) => ({
        ruleId: f.ruleId,
        severity: f.severity,
        file: f.file,
        line: f.line,
        message: f.message,
        recommendation: f.recommendation,
      })),
    },
    null,
    2,
  );
}
