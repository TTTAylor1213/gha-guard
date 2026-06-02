/**
 * Rule registry — exports all active rules.
 *
 * To add a new rule:
 * 1. Create a new file in src/rules/ implementing the Rule interface.
 * 2. Import and add it to the `rules` array below.
 */

import type { Rule } from "../scanner/types.js";

/**
 * All active rules, evaluated in order.
 * Currently empty — rules will be implemented in subsequent phases.
 */
export const rules: Rule[] = [];
