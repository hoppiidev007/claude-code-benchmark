import { readFileSync, readdirSync, writeFileSync, existsSync } from "fs";
import { join, basename } from "path";

interface ExpectedBug {
  id: string;
  description: string;
  severity: string;
  keywords: string[];
}

interface Expected {
  [taskName: string]: {
    bugs: ExpectedBug[];
  };
}

interface Finding {
  id: string;
  severity: string;
  category: string;
  line: number;
  description: string;
  suggestion: string;
}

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
const EXPECTED_PATH = join(ROOT, "answers", "expected.json");
const RESULTS_DIR = join(ROOT, "results");

function parseFindings(output: string): Finding[] {
  // Extract JSON block from output
  const jsonMatch = output.match(/```json\s*([\s\S]*?)```/);
  const jsonStr = jsonMatch ? jsonMatch[1] : output;

  try {
    // Try to parse the whole thing as JSON
    const parsed = JSON.parse(jsonStr.trim());
    if (parsed.findings && Array.isArray(parsed.findings)) {
      return parsed.findings;
    }
    return [];
  } catch {
    // Try to find a JSON object in the text
    const objectMatch = jsonStr.match(/\{[\s\S]*"findings"[\s\S]*\}/);
    if (objectMatch) {
      try {
        const parsed = JSON.parse(objectMatch[0]);
        return parsed.findings || [];
      } catch {
        return [];
      }
    }
    return [];
  }
}

function matchBug(bug: ExpectedBug, findings: Finding[]): boolean {
  const keywords = bug.keywords.map((k) => k.toLowerCase());

  for (const finding of findings) {
    const text = `${finding.description} ${finding.suggestion}`.toLowerCase();
    const matchCount = keywords.filter((kw) => text.includes(kw)).length;
    // Require at least 2 keyword matches for confidence
    if (matchCount >= 2) {
      return true;
    }
  }
  return false;
}

function scoreTask(
  taskName: string,
  expected: ExpectedBug[],
  findings: Finding[]
): TaskScore {
  const detectedIds: string[] = [];
  const missedIds: string[] = [];

  for (const bug of expected) {
    if (matchBug(bug, findings)) {
      detectedIds.push(bug.id);
    } else {
      missedIds.push(bug.id);
    }
  }

  const truePositives = detectedIds.length;
  const expectedCount = expected.length;
  const totalFindings = findings.length;

  // False positives: findings that don't match any expected bug
  // Approximation: total findings minus true positives
  const falsePositives = Math.max(0, totalFindings - truePositives);

  const recall = expectedCount > 0 ? truePositives / expectedCount : 0;
  const precision =
    totalFindings > 0 ? truePositives / totalFindings : 0;
  const f1 =
    recall + precision > 0
      ? (2 * recall * precision) / (recall + precision)
      : 0;

  return {
    task: taskName,
    expectedBugs: expectedCount,
    detectedBugs: truePositives,
    totalFindings,
    truePositives,
    falsePositives,
    recall,
    precision,
    f1,
    detectedIds,
    missedIds,
  };
}

function main() {
  const config = process.argv[2] || "bare";
  const configDir = join(RESULTS_DIR, config);

  if (!existsSync(configDir)) {
    console.error(`Results directory not found: ${configDir}`);
    console.error("Run 'npm run bench -- --config " + config + "' first.");
    process.exit(1);
  }

  const expected: Expected = JSON.parse(readFileSync(EXPECTED_PATH, "utf-8"));
  const files = readdirSync(configDir).filter((f) => f.endsWith(".txt"));

  // Group files by run number
  const runGroups = new Map<number, Map<string, string>>();
  for (const file of files) {
    const match = file.match(/^run(\d+)_(.+)\.txt$/);
    if (!match) continue;
    const runNum = parseInt(match[1]);
    const taskName = match[2];
    if (!runGroups.has(runNum)) runGroups.set(runNum, new Map());
    runGroups.get(runNum)!.set(taskName, join(configDir, file));
  }

  const results: RunResult[] = [];

  for (const [runNum, tasks] of [...runGroups.entries()].sort(
    (a, b) => a[0] - b[0]
  )) {
    const taskScores: TaskScore[] = [];

    for (const [taskName, filePath] of [...tasks.entries()].sort()) {
      const output = readFileSync(filePath, "utf-8");
      const findings = parseFindings(output);
      const expectedBugs = expected[taskName]?.bugs || [];
      const score = scoreTask(taskName, expectedBugs, findings);
      taskScores.push(score);
    }

    const avgRecall =
      taskScores.reduce((s, t) => s + t.recall, 0) / taskScores.length;
    const avgPrecision =
      taskScores.reduce((s, t) => s + t.precision, 0) / taskScores.length;
    const avgF1 =
      avgRecall + avgPrecision > 0
        ? (2 * avgRecall * avgPrecision) / (avgRecall + avgPrecision)
        : 0;

    results.push({
      run: runNum,
      tasks: taskScores,
      aggregate: { recall: avgRecall, precision: avgPrecision, f1: avgF1 },
    });
  }

  // Save results
  const outputPath = join(RESULTS_DIR, `${config}-scored.json`);
  writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`Scores saved to: ${outputPath}`);

  // Print summary
  console.log(`\n=== Scores for config: ${config} ===\n`);
  for (const run of results) {
    console.log(`Run ${run.run}:`);
    console.log(
      `  Recall: ${(run.aggregate.recall * 100).toFixed(1)}%  Precision: ${(run.aggregate.precision * 100).toFixed(1)}%  F1: ${(run.aggregate.f1 * 100).toFixed(1)}%`
    );
  }

  if (results.length > 1) {
    const medianIdx = Math.floor(results.length / 2);
    const sorted = [...results].sort(
      (a, b) => a.aggregate.f1 - b.aggregate.f1
    );
    const median = sorted[medianIdx];
    console.log(`\nMedian (Run ${median.run}):`);
    console.log(
      `  Recall: ${(median.aggregate.recall * 100).toFixed(1)}%  Precision: ${(median.aggregate.precision * 100).toFixed(1)}%  F1: ${(median.aggregate.f1 * 100).toFixed(1)}%`
    );
  }
}

main();
