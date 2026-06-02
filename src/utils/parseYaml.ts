/**
 * YAML parsing wrapper using the `yaml` library.
 */

import { parse } from "yaml";

/**
 * Parse a YAML string into a plain JavaScript object.
 *
 * @param content - Raw YAML file content.
 * @returns Parsed object. Returns an empty object for empty/whitespace-only input.
 */
export function parseYaml(content: string): Record<string, unknown> {
  if (!content.trim()) return {};
  const result = parse(content);
  // If YAML document is a scalar or null, return an empty object
  if (result === null || result === undefined) return {};
  if (typeof result !== "object") return {};
  return result as Record<string, unknown>;
}
