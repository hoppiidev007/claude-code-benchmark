import { readFileSync, readdirSync, existsSync } from "fs";
import { join } from "path";

interface TaskScore {
  task: string;
  passed: number;
  total: number;
  successRate: number;
}

interface ConfigScore {
  config: string;
  totalTasks: number;
  totalRuns: number;
  overallSuccessRate: number;
  perTask: TaskScore[];
  perRun: { run: number; passed: number; total: number; successRate: number }[];
}

const ROOT = join(import.meta.dirname, "..");
const RESULTS_DIR = join(ROOT, "results");

function main() {
  if (!existsSync(RESULTS_DIR)) {
    console.error("No results directory found. Run benchmarks first.");
    process.exit(1);
  }

  // Find all scored JSON files
  const scoredFiles = readdirSync(RESULTS_DIR).filter((f) =>
    f.endsWith("-scored.json")
  );

  if (scoredFiles.length === 0) {
    console.error("No scored results found. Run 'npm run score' first.");
    process.exit(1);
  }

  const configs: ConfigScore[] = scoredFiles.map((f) =>
    JSON.parse(readFileSync(join(RESULTS_DIR, f), "utf-8"))
  );

  // Collect all task names
  const allTasks = new Set<string>();
  for (const c of configs) {
    for (const t of c.perTask) {
      allTasks.add(t.task);
    }
  }
  const taskList = [...allTasks].sort();

  // Print markdown report
  console.log("# Claude Code Benchmark Report\n");
  console.log("## Overall Success Rate\n");
  console.log("| Config | Success Rate | Runs |");
  console.log("|--------|-------------|------|");
  for (const c of configs) {
    console.log(
      `| ${c.config} | **${c.overallSuccessRate.toFixed(1)}%** | ${c.totalRuns} |`
    );
  }

  // Delta if 2 configs
  if (configs.length === 2) {
    const delta = configs[1].overallSuccessRate - configs[0].overallSuccessRate;
    const sign = delta >= 0 ? "+" : "";
    console.log(
      `\n**Delta (${configs[1].config} vs ${configs[0].config}): ${sign}${delta.toFixed(1)}pp**\n`
    );
  }

  console.log("\n## Per-Task Breakdown\n");

  // Header
  const header = ["| Task", ...configs.map((c) => c.config), "|"].join(" | ");
  const separator = ["|---", ...configs.map(() => "---"), "|"].join("|");
  console.log(header);
  console.log(separator);

  for (const task of taskList) {
    const cells = configs.map((c) => {
      const t = c.perTask.find((p) => p.task === task);
      if (!t) return "-";
      return `${t.successRate.toFixed(0)}%`;
    });
    console.log(`| ${task} | ${cells.join(" | ")} |`);
  }

  console.log("\n## Per-Run Breakdown\n");
  for (const c of configs) {
    console.log(`### ${c.config}\n`);
    console.log("| Run | Passed | Total | Rate |");
    console.log("|-----|--------|-------|------|");
    for (const r of c.perRun) {
      console.log(`| ${r.run} | ${r.passed} | ${r.total} | ${r.successRate.toFixed(0)}% |`);
    }
    console.log("");
  }
}

main();
