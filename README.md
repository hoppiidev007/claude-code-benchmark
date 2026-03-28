# Claude Code Benchmark

Benchmark for measuring the effectiveness of `CLAUDE.md` (project-level instructions) on Claude Code's bug-fixing ability.

## Methodology

Based on the ETH Zurich paper "Evaluating AGENTS.md":

1. Each task gives Claude Code a **buggy code file** and **tests that fail on the buggy code**
2. Claude must fix the code to make all tests pass
3. Success metric = **success rate** (did all tests pass after the fix?)
4. Compare two configs: `bare` (no CLAUDE.md) vs `with-claude-md` (CLAUDE.md appended to system prompt)

## Tasks (10 total)

| # | Task | Bug Type |
|---|------|----------|
| 01 | stale-closure | useEffect with missing dependency causing stale state |
| 02 | race-condition | Fetch without AbortController causing stale data |
| 03 | xss-vulnerability | dangerouslySetInnerHTML with unsanitized input |
| 04 | unsafe-cast | `as UserData` without runtime validation |
| 05 | key-prop-misuse | Array index as key in sortable list |
| 06 | unhandled-async | Async form submit without try-catch |
| 07 | env-var-exposure | Client component using `process.env` without NEXT_PUBLIC_ |
| 08 | n-plus-one-fetch | Loop fetching authors one by one |
| 09 | rerender-explosion | Context Provider with inline object value |
| 10 | unauthed-action | Server Action without auth check |

## Setup

```bash
npm install
```

## Running the Benchmark

```bash
# Run without CLAUDE.md (baseline)
npm run bench -- --config bare --runs 3 --model sonnet

# Run with CLAUDE.md
npm run bench -- --config with-claude-md --runs 3 --model sonnet

# Score results
npm run score -- bare
npm run score -- with-claude-md

# Compare configs
npm run report
```

## Running Tests Locally

To verify that tests fail on the buggy code:

```bash
npx vitest run
```

All tests should FAIL on the buggy code. After fixing, they should pass.

## Directory Structure

```
claude-code-benchmark/
├── README.md
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── tasks/
│   ├── 01-stale-closure/
│   │   ├── code.tsx          # Buggy code
│   │   ├── code.test.tsx     # Tests (FAIL on buggy, PASS on fixed)
│   │   └── prompt.md         # Instruction for Claude
│   ├── 02-race-condition/
│   │   └── ...
│   └── ... (10 tasks)
├── scripts/
│   ├── run-bench.sh          # Run benchmark
│   ├── score.ts              # Calculate success rates
│   └── report.ts             # Compare configs
├── results/                  # Benchmark output
├── CLAUDE.md                 # Guidelines (used in with-claude-md config)
└── CLAUDE.md.example         # Same as CLAUDE.md (for reference)
```

## Scoring

- **Success rate** = (tasks where all tests passed) / (total tasks) x 100%
- Reported per-task and per-run
- Comparison shows the delta between configs in percentage points
