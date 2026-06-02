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

import type { Finding } from "../scanner/types.js";

const DEDUCTIONS: Record<string, number> = {
  high: 15,
  medium: 10,
  low: 5,
};

/**
 * Calculate a security score (0–100) from a list of findings.
 * Higher = more secure.
 */
export function calculateScore(findings: Finding[]): number {
  let score = 100;

  for (const f of findings) {
    const deduct = DEDUCTIONS[f.severity] ?? 0;
    score -= deduct;
  }

  return Math.max(0, Math.min(100, score));
}
