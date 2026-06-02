/**
 * Basic tests for the project skeleton — verifies setup is correct.
 *
 * Full security rule tests will be added with each rule implementation.
 */

import { describe, it, expect } from "vitest";
import { parseYaml } from "../src/utils/parseYaml.js";
import { calculateScore } from "../src/report/score.js";
import { formatText } from "../src/report/formatText.js";
import { formatJson } from "../src/report/formatJson.js";
import type { Finding, ScanResult } from "../src/scanner/types.js";

describe("YAML parser", () => {
  it("parses simple workflow YAML", () => {
    const yaml = `
name: CI
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
`;
    const result = parseYaml(yaml);
    expect(result.name).toBe("CI");
    expect(result.on).toBeDefined();
    expect(result.jobs).toBeDefined();
  });

  it("returns empty object for empty input", () => {
    expect(parseYaml("")).toEqual({});
    expect(parseYaml("   ")).toEqual({});
  });
});

describe("score calculation", () => {
  it("returns 100 for no findings", () => {
    expect(calculateScore([])).toBe(100);
  });

  it("deducts 15 per high finding", () => {
    const findings: Finding[] = [
      {
        ruleId: "GHA001",
        severity: "high",
        file: "test.yml",
        message: "test",
        recommendation: "fix",
      },
    ];
    expect(calculateScore(findings)).toBe(85);
  });

  it("deducts 10 per medium finding", () => {
    const findings: Finding[] = [
      {
        ruleId: "GHA003",
        severity: "medium",
        file: "test.yml",
        message: "test",
        recommendation: "fix",
      },
    ];
    expect(calculateScore(findings)).toBe(90);
  });

  it("deducts 5 per low finding", () => {
    const findings: Finding[] = [
      {
        ruleId: "GHA002",
        severity: "low",
        file: "test.yml",
        message: "test",
        recommendation: "fix",
      },
    ];
    expect(calculateScore(findings)).toBe(95);
  });

  it("clamps to 0", () => {
    const findings: Finding[] = Array.from({ length: 10 }, (_, i) => ({
      ruleId: `GHA-${i}`,
      severity: "high" as const,
      file: "test.yml",
      message: "test",
      recommendation: "fix",
    }));
    expect(calculateScore(findings)).toBe(0);
  });
});

describe("text report formatter", () => {
  it("produces a report with header and score", () => {
    const result: ScanResult = {
      repository: "./test-repo",
      score: 100,
      findings: [],
    };
    const output = formatText(result);
    expect(output).toContain("GHA Guard Security Report");
    expect(output).toContain("./test-repo");
    expect(output).toContain("100/100");
    expect(output).toContain("✅");
  });

  it("includes findings grouped by severity", () => {
    const result: ScanResult = {
      repository: ".",
      score: 75,
      findings: [
        {
          ruleId: "GHA001",
          severity: "high",
          file: "ci.yml",
          message: "Unsafe checkout",
          recommendation: "Use pull_request instead",
        },
      ],
    };
    const output = formatText(result);
    expect(output).toContain("High:");
    expect(output).toContain("Unsafe checkout");
  });
});

describe("JSON report formatter", () => {
  it("produces valid JSON with expected structure", () => {
    const result: ScanResult = {
      repository: ".",
      score: 72,
      findings: [
        {
          ruleId: "GHA001",
          severity: "high",
          file: ".github/workflows/ci.yml",
          message: "Unsafe checkout",
          recommendation: "Use pull_request",
        },
      ],
    };
    const json = formatJson(result);
    const parsed = JSON.parse(json);
    expect(parsed.score).toBe(72);
    expect(parsed.findings).toHaveLength(1);
    expect(parsed.findings[0].ruleId).toBe("GHA001");
    expect(parsed.findings[0].severity).toBe("high");
  });
});
