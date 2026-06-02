/**
 * gha-guard CLI — GitHub Actions security auditor.
 *
 * Usage:
 *   gha-guard scan <path> [--format text|json] [--fail-on low|medium|high|none]
 */

import { Command } from "commander";
import { scanRepository } from "./scanner/scanRepository.js";
import { formatText } from "./report/formatText.js";
import { formatJson } from "./report/formatJson.js";
import type { OutputFormat, FailOn } from "./scanner/types.js";

const program = new Command();

program
  .name("gha-guard")
  .description("GitHub Actions security auditor for open-source maintainers")
  .version("0.1.0");

program
  .command("scan")
  .argument("[path]", "Repository path to scan", ".")
  .option("-f, --format <format>", "Output format: text or json", "text")
  .option(
    "--fail-on <severity>",
    "Exit with non-zero if findings at or above this severity exist",
    "none",
  )
  .action(async (path: string, options: { format: string; failOn: string }) => {
    const format = options.format as OutputFormat;
    const failOn = options.failOn as FailOn;

    const result = await scanRepository(path);

    // Determine exit code based on --fail-on
    let exitCode = 0;
    if (failOn !== "none") {
      const severities: FailOn[] = ["low", "medium", "high"];
      const threshold = severities.indexOf(failOn);
      const hasHigh = result.findings.some((f) => f.severity === "high");
      const hasMedium = result.findings.some((f) => f.severity === "medium");
      const hasLow = result.findings.some((f) => f.severity === "low");

      if (threshold <= 0 && hasLow) exitCode = 1;
      if (threshold <= 1 && hasMedium) exitCode = 1;
      if (threshold <= 2 && hasHigh) exitCode = 1;
    }

    // Output
    if (format === "json") {
      console.log(formatJson(result));
    } else {
      console.log(formatText(result));
    }

    process.exit(exitCode);
  });

program.parse();
