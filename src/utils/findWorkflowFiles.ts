/**
 * Find all GitHub Actions workflow files under a repository root.
 */

import { readdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const WORKFLOW_DIR = join(".github", "workflows");

/**
 * Recursively locate all .yml / .yaml files under .github/workflows/.
 *
 * @param root - Absolute path to the repository root.
 * @returns Array of file paths relative to root.
 */
export async function findWorkflowFiles(root: string): Promise<string[]> {
  const results: string[] = [];
  const workflowDir = join(root, WORKFLOW_DIR);

  try {
    await stat(workflowDir);
  } catch {
    // .github/workflows/ does not exist — not an error, just no workflows.
    return results;
  }

  const entries = await readdir(workflowDir, { withFileTypes: true });

  for (const entry of entries) {
    const full = join(workflowDir, entry.name);
    if (entry.isDirectory()) {
      // Recurse into subdirectories (uncommon but valid)
      const subFiles = await findWorkflowFilesRecursive(full);
      for (const sf of subFiles) {
        results.push(relative(root, join(workflowDir, sf)));
      }
    } else if (entry.isFile() && /\.(yml|yaml)$/i.test(entry.name)) {
      results.push(relative(root, full));
    }
  }

  return results;
}

/** Recursively list .yml/.yaml files inside a directory. */
async function findWorkflowFilesRecursive(dir: string): Promise<string[]> {
  const results: string[] = [];

  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = await findWorkflowFilesRecursive(full);
      results.push(...sub.map((s) => join(entry.name, s)));
    } else if (entry.isFile() && /\.(yml|yaml)$/i.test(entry.name)) {
      results.push(entry.name);
    }
  }

  return results;
}
