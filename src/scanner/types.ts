/**
 * Shared types for the gha-guard scanner, rules, and report system.
 */

/** Severity level of a finding. */
export type Severity = "low" | "medium" | "high";

/** A single security finding produced by a rule. */
export interface Finding {
  /** Unique rule identifier, e.g. "GHA001" */
  ruleId: string;
  /** Severity level */
  severity: Severity;
  /** File path relative to the repository root */
  file: string;
  /** Approximate line number (1-based), if detectable */
  line?: number;
  /** Human-readable description of the issue */
  message: string;
  /** Suggested fix or remediation */
  recommendation: string;
}

/** Context passed to every rule's check() method. */
export interface RuleContext {
  /** Parsed workflow YAML (object or array depending on structure) */
  workflow: Record<string, unknown>;
  /** Path to the workflow file relative to the repository root */
  filePath: string;
  /** Absolute path to the repository root */
  repositoryRoot: string;
}

/** Interface that every security rule must implement. */
export interface Rule {
  /** Unique identifier, e.g. "GHA001" */
  id: string;
  /** Short human-readable name */
  name: string;
  /** Longer description of what the rule checks */
  description: string;
  /** Default severity — individual findings may override this */
  severity: Severity;
  /**
   * Check the given workflow context and return zero or more findings.
   * Must return an empty array (not null) when no issues are found.
   */
  check(context: RuleContext): Finding[];
}

/** Result of scanning an entire repository. */
export interface ScanResult {
  /** Repository path scanned */
  repository: string;
  /** Composite security score (0–100) */
  score: number;
  /** All findings across all workflow files */
  findings: Finding[];
}

/** Supported output formats. */
export type OutputFormat = "text" | "json";

/** Fail-on threshold for --fail-on flag. */
export type FailOn = "low" | "medium" | "high" | "none";
