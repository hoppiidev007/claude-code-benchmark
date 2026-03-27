import { readFileSync, existsSync, readdirSync } from "fs";
import { join } from "path";

interface TaskScore {
  task: string;
  expectedBugs: number;
  detectedBugs: number;
  totalFindings: number;
  truePositives: number;
  falsePositives: number;
  recall: number;
  precision: number;
  f1: number;
  detectedIds: string[];
  missedIds: string[];
}

interface RunResult {
  run: number;
  tasks: TaskScore[];
  aggregate: {
    recall: number;
    precision: number;
    f1: number;
  };
}

const ROOT = join(import.meta.dirname, "..");
const RESULTS_DIR = join(ROOT, "results");

function pct(n: number): string {
  return (n * 100).toFixed(1) + "%";
}

function getMedian(results: RunResult[]): RunResult {
  const sorted = [...results].sort(
    (a, b) => a.aggregate.f1 - b.aggregate.f1
  );
  return sorted[Math.floor(sorted.length / 2)];
}

function main() {
  // Find all scored result files
  const scoredFiles = readdirSync(RESULTS_DIR).filter((f) =>
    f.endsWith("-scored.json")
  );

  if (scoredFiles.length === 0) {
    console.error("No scored results found. Run 'npm run score' first.");
    process.exit(1);
  }

  const configs = new Map<string, RunResult[]>();
  for (const file of scoredFiles) {
    const configName = file.replace("-scored.json", "");
    const data: RunResult[] = JSON.parse(
      readFileSync(join(RESULTS_DIR, file), "utf-8")
    );
    configs.set(configName, data);
  }

  // === Summary Table ===
  console.log("# Claude Code Review Benchmark Report\n");
  console.log("## Summary\n");
  console.log(
    "| Config | Recall | Precision | F1 | Runs |"
  );
  console.log(
    "|--------|--------|-----------|-----|------|"
  );

  for (const [name, results] of configs) {
    const median = getMedian(results);
    console.log(
      `| ${name} | ${pct(median.aggregate.recall)} | ${pct(median.aggregate.precision)} | ${pct(median.aggregate.f1)} | ${results.length} |`
    );
  }

  // === Per-task breakdown for each config ===
  for (const [name, results] of configs) {
    const median = getMedian(results);

    console.log(`\n## ${name} (Run ${median.run} — median)\n`);
    console.log(
      "| Task | Expected | Detected | Findings | Recall | Precision | F1 | Missed |"
    );
    console.log(
      "|------|----------|----------|----------|--------|-----------|-----|--------|"
    );

    for (const task of median.tasks) {
      const missed =
        task.missedIds.length > 0 ? task.missedIds.join(", ") : "—";
      console.log(
        `| ${task.task} | ${task.expectedBugs} | ${task.detectedBugs} | ${task.totalFindings} | ${pct(task.recall)} | ${pct(task.precision)} | ${pct(task.f1)} | ${missed} |`
      );
    }
  }

  // === Comparison (if multiple configs) ===
  if (configs.size >= 2) {
    const entries = [...configs.entries()];
    const base = getMedian(entries[0][1]);
    const compare = getMedian(entries[1][1]);

    console.log("\n## Comparison\n");
    console.log(
      `| Metric | ${entries[0][0]} | ${entries[1][0]} | Delta |`
    );
    console.log("|--------|--------|--------|-------|");

    const deltaR = compare.aggregate.recall - base.aggregate.recall;
    const deltaP = compare.aggregate.precision - base.aggregate.precision;
    const deltaF = compare.aggregate.f1 - base.aggregate.f1;

    console.log(
      `| Recall | ${pct(base.aggregate.recall)} | ${pct(compare.aggregate.recall)} | ${deltaR >= 0 ? "+" : ""}${pct(deltaR)} |`
    );
    console.log(
      `| Precision | ${pct(base.aggregate.precision)} | ${pct(compare.aggregate.precision)} | ${deltaP >= 0 ? "+" : ""}${pct(deltaP)} |`
    );
    console.log(
      `| F1 | ${pct(base.aggregate.f1)} | ${pct(compare.aggregate.f1)} | ${deltaF >= 0 ? "+" : ""}${pct(deltaF)} |`
    );
  }
}

main();
