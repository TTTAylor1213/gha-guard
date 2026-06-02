/**
 * Library entry point — exports the public API for programmatic use.
 *
 * @example
 * ```ts
 * import { scanRepository } from "gha-guard";
 * const result = await scanRepository("./my-repo");
 * console.log(result.score);
 * ```
 */

export { scanRepository } from "./scanner/scanRepository.js";
export { scanWorkflow } from "./scanner/scanWorkflow.js";
export { formatText } from "./report/formatText.js";
export { formatJson } from "./report/formatJson.js";
export { calculateScore } from "./report/score.js";
export type {
  Finding,
  Rule,
  RuleContext,
  ScanResult,
  Severity,
  OutputFormat,
  FailOn,
} from "./scanner/types.js";
