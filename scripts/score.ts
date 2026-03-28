import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

interface RunResult {
  run: number;
  task: string;
  result: "pass" | "fail";
  time: number;
  config: string;
}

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
  const config = process.argv[2] || "bare";
  const resultsFile = join(RESULTS_DIR, `${config}-results.jsonl`);

  if (!existsSync(resultsFile)) {
    console.error(`Results file not found: ${resultsFile}`);
    console.error(`Run 'npm run bench -- --config ${config}' first.`);
    process.exit(1);
  }

  const lines = readFileSync(resultsFile, "utf-8")
    .split("\n")
    .filter((l) => l.trim());
  const results: RunResult[] = lines.map((l) => JSON.parse(l));

  // Group by task
  const taskMap = new Map<string, { passed: number; total: number }>();
  for (const r of results) {
    if (!taskMap.has(r.task)) taskMap.set(r.task, { passed: 0, total: 0 });
    const entry = taskMap.get(r.task)!;
    entry.total++;
    if (r.result === "pass") entry.passed++;
  }

  const perTask: TaskScore[] = [...taskMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([task, { passed, total }]) => ({
      task,
      passed,
      total,
      successRate: total > 0 ? (passed / total) * 100 : 0,
    }));

  // Group by run
  const runMap = new Map<number, { passed: number; total: number }>();
  for (const r of results) {
    if (!runMap.has(r.run)) runMap.set(r.run, { passed: 0, total: 0 });
    const entry = runMap.get(r.run)!;
    entry.total++;
    if (r.result === "pass") entry.passed++;
  }

  const perRun = [...runMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([run, { passed, total }]) => ({
      run,
      passed,
      total,
      successRate: total > 0 ? (passed / total) * 100 : 0,
    }));

  // Overall
  const totalPassed = results.filter((r) => r.result === "pass").length;
  const totalResults = results.length;
  const overallSuccessRate =
    totalResults > 0 ? (totalPassed / totalResults) * 100 : 0;

  const score: ConfigScore = {
    config,
    totalTasks: taskMap.size,
    totalRuns: runMap.size,
    overallSuccessRate,
    perTask,
    perRun,
  };

  // Save
  const outputPath = join(RESULTS_DIR, `${config}-scored.json`);
  writeFileSync(outputPath, JSON.stringify(score, null, 2));
  console.log(`Scores saved to: ${outputPath}`);

  // Print summary
  console.log(`\n=== Scores for config: ${config} ===\n`);
  console.log(`Overall Success Rate: ${overallSuccessRate.toFixed(1)}%\n`);

  console.log("Per Task:");
  for (const t of perTask) {
    const bar = t.successRate === 100 ? "PASS" : t.successRate === 0 ? "FAIL" : "PARTIAL";
    console.log(`  ${t.task.padEnd(25)} ${t.passed}/${t.total} (${t.successRate.toFixed(0)}%) ${bar}`);
  }

  console.log("\nPer Run:");
  for (const r of perRun) {
    console.log(`  Run ${r.run}: ${r.passed}/${r.total} (${r.successRate.toFixed(0)}%)`);
  }
}

main();
