/**
 * Shared types for the gha-guard scanner, rules, and report system.
 */
/** Severity level of a finding. */
type Severity = "low" | "medium" | "high";
/** A single security finding produced by a rule. */
interface Finding {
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
interface RuleContext {
    /** Parsed workflow YAML (object or array depending on structure) */
    workflow: Record<string, unknown>;
    /** Path to the workflow file relative to the repository root */
    filePath: string;
    /** Absolute path to the repository root */
    repositoryRoot: string;
}
/** Interface that every security rule must implement. */
interface Rule {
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
interface ScanResult {
    /** Repository path scanned */
    repository: string;
    /** Composite security score (0–100) */
    score: number;
    /** All findings across all workflow files */
    findings: Finding[];
}
/** Supported output formats. */
type OutputFormat = "text" | "json";
/** Fail-on threshold for --fail-on flag. */
type FailOn = "low" | "medium" | "high" | "none";

/**
 * Repository scanner — finds workflow files and runs all rules against them.
 */

/**
 * Scan an entire repository directory for workflow security issues.
 *
 * @param root - Path to the repository root (absolute or relative)
 * @returns A ScanResult with all findings and a composite security score.
 */
declare function scanRepository(root: string): Promise<ScanResult>;

/**
 * Single-workflow scanner — runs all rules against one parsed workflow file.
 */

/**
 * Run all configured rules against a single workflow and return findings.
 */
declare function scanWorkflow(workflow: Record<string, unknown>, filePath: string, repositoryRoot: string, rules: Rule[]): Finding[];

/**
 * Plain-text report formatter.
 */

/**
 * Format a scan result as a human-readable text report.
 */
declare function formatText(result: ScanResult): string;

/**
 * JSON report formatter.
 */

/**
 * Format a scan result as a JSON string.
 */
declare function formatJson(result: ScanResult): string;

/**
 * Security scoring algorithm.
 *
 * Starts at 100 and deducts points per finding, weighted by severity:
 * - high: -15 points each
 * - medium: -10 points each
 * - low: -5 points each
 *
 * Score is clamped to [0, 100].
 */

/**
 * Calculate a security score (0–100) from a list of findings.
 * Higher = more secure.
 */
declare function calculateScore(findings: Finding[]): number;

export { type FailOn, type Finding, type OutputFormat, type Rule, type RuleContext, type ScanResult, type Severity, calculateScore, formatJson, formatText, scanRepository, scanWorkflow };
