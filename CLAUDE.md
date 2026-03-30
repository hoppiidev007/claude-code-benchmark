# CLAUDE.md Compliance Benchmark

This is a benchmark tool for measuring CLAUDE.md rule compliance rate.

## Project Structure

- `lib/` — Mock project libraries (fetchClient, AppError, logger, etc.)
- `types/` — Shared TypeScript type definitions
- `rules/` — Rule definitions (20 rules in rules.json)
- `claude-md-configs/` — CLAUDE.md patterns to compare (none, A-D)
- `tasks/` — Implementation tasks with compliance tests
- `scripts/` — Benchmark execution and reporting scripts
- `results/` — Benchmark results output

## Commands

- `npm run bench` — Run the full benchmark
- `npm run score -- <config>` — Show scores for a specific config
- `npm run report` — Generate comparison report across all configs

## Development Notes

- Tests are text/regex-based compliance checks (not functional tests)
- Each task's `code.test.ts` reads the generated `code.tsx` and checks for rule compliance
- The benchmark script uses `claude -p` to generate code, then runs vitest to check compliance
