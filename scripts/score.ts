import { readFileSync, existsSync } from "fs";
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
  const config = process.argv[2];
  if (!config) {
    console.error("Usage: npm run score -- <config>");
    console.error("  e.g. npm run score -- none");
    process.exit(1);
  }

  const resultsFile = join(RESULTS_DIR, `${config}-results.jsonl`);
  if (!existsSync(resultsFile)) {
    console.error(`Results file not found: ${resultsFile}`);
    process.exit(1);
  }

  const lines = readFileSync(resultsFile, "utf-8")
    .split("\n")
    .filter((l) => l.trim());
  const results: TaskResult[] = lines.map((l) => JSON.parse(l));

  console.log(`\n=== Compliance Scores: ${config} ===\n`);

  let totalChecks = 0;
  let totalPassed = 0;

  console.log(
    "Task".padEnd(30) +
      "Passed".padEnd(10) +
      "Total".padEnd(10) +
      "Rate".padEnd(10) +
      "Time"
  );
  console.log("-".repeat(70));

  for (const r of results) {
    totalChecks += r.total_checks;
    totalPassed += r.passed_checks;
    console.log(
      r.task.padEnd(30) +
        String(r.passed_checks).padEnd(10) +
        String(r.total_checks).padEnd(10) +
        `${r.compliance_rate}%`.padEnd(10) +
        `${r.time}s`
    );
    if (r.failed_rules.length > 0) {
      console.log(`  Failed: ${r.failed_rules.join(", ")}`);
    }
  }

  const overallRate =
    totalChecks > 0 ? ((totalPassed / totalChecks) * 100).toFixed(1) : "0.0";
  console.log("-".repeat(70));
  console.log(
    "TOTAL".padEnd(30) +
      String(totalPassed).padEnd(10) +
      String(totalChecks).padEnd(10) +
      `${overallRate}%`
  );
}

main();
