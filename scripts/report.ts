import { readFileSync, readdirSync, existsSync } from "fs";
import { join } from "path";

interface TaskResult {
  task: string;
  config: string;
  total_checks: number;
  passed_checks: number;
  compliance_rate: number;
  failed_rules: string[];
  time: number;
}

const ROOT = join(import.meta.dirname, "..");
const RESULTS_DIR = join(ROOT, "results");

function main() {
  if (!existsSync(RESULTS_DIR)) {
    console.error("No results directory found. Run benchmarks first.");
    process.exit(1);
  }

  const resultFiles = readdirSync(RESULTS_DIR).filter((f) =>
    f.endsWith("-results.jsonl")
  );

  if (resultFiles.length === 0) {
    console.error("No result files found. Run 'npm run bench' first.");
    process.exit(1);
  }

  // Parse all results grouped by config
  const configResults = new Map<string, TaskResult[]>();
  for (const file of resultFiles) {
    const lines = readFileSync(join(RESULTS_DIR, file), "utf-8")
      .split("\n")
      .filter((l) => l.trim());
    const results: TaskResult[] = lines.map((l) => JSON.parse(l));
    if (results.length > 0) {
      configResults.set(results[0].config, results);
    }
  }

  // Config order
  const configOrder = [
    "none",
    "a-minimal",
    "b-moderate",
    "c-comprehensive",
    "d-verbose",
  ];
  const configs = configOrder.filter((c) => configResults.has(c));

  // Collect all task names
  const allTasks = new Set<string>();
  for (const results of configResults.values()) {
    for (const r of results) {
      allTasks.add(r.task);
    }
  }
  const taskList = [...allTasks].sort();

  // Print markdown report
  console.log("# CLAUDE.md Compliance Benchmark Report\n");

  // Summary table
  console.log("## Overall Compliance Rate\n");
  console.log("| Pattern | Rules | Est. Lines | Compliance Rate | Avg Time |");
  console.log("|---------|-------|-----------|-----------------|----------|");

  const ruleCountMap: Record<string, number> = {
    none: 0,
    "a-minimal": 5,
    "b-moderate": 10,
    "c-comprehensive": 20,
    "d-verbose": 20,
  };
  const lineCountMap: Record<string, string> = {
    none: "0",
    "a-minimal": "~30",
    "b-moderate": "~60",
    "c-comprehensive": "~120",
    "d-verbose": "~400",
  };

  for (const config of configs) {
    const results = configResults.get(config)!;
    const totalChecks = results.reduce((s, r) => s + r.total_checks, 0);
    const totalPassed = results.reduce((s, r) => s + r.passed_checks, 0);
    const rate =
      totalChecks > 0 ? ((totalPassed / totalChecks) * 100).toFixed(1) : "0.0";
    const avgTime = (
      results.reduce((s, r) => s + r.time, 0) / results.length
    ).toFixed(0);
    console.log(
      `| ${config} | ${ruleCountMap[config]} | ${lineCountMap[config]} | **${rate}%** | ${avgTime}s |`
    );
  }

  // Per-task breakdown
  console.log("\n## Per-Task Compliance Rate\n");

  const header = ["| Task", ...configs, "|"].join(" | ");
  const separator = ["|---", ...configs.map(() => "---"), "|"].join("|");
  console.log(header);
  console.log(separator);

  for (const task of taskList) {
    const cells = configs.map((config) => {
      const results = configResults.get(config)!;
      const r = results.find((x) => x.task === task);
      if (!r) return "-";
      return `${r.compliance_rate}%`;
    });
    console.log(`| ${task} | ${cells.join(" | ")} |`);
  }

  // Failed rules analysis
  console.log("\n## Most Frequently Violated Rules\n");
  const ruleFailCount = new Map<string, number>();
  for (const results of configResults.values()) {
    for (const r of results) {
      for (const rule of r.failed_rules) {
        ruleFailCount.set(rule, (ruleFailCount.get(rule) || 0) + 1);
      }
    }
  }
  const sortedFailures = [...ruleFailCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  if (sortedFailures.length > 0) {
    console.log("| Rule | Violations |");
    console.log("|------|-----------|");
    for (const [rule, count] of sortedFailures) {
      console.log(`| ${rule} | ${count} |`);
    }
  } else {
    console.log("No violations recorded.");
  }
}

main();
