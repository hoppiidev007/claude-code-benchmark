#!/usr/bin/env bash
set -euo pipefail

# Usage: npm run bench -- --config bare|with-claude-md [--runs 3] [--model sonnet]
CONFIG="bare"
RUNS=3
MODEL="sonnet"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --config) CONFIG="$2"; shift 2 ;;
    --runs)   RUNS="$2"; shift 2 ;;
    --model)  MODEL="$2"; shift 2 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
TASKS_DIR="$ROOT_DIR/tasks"
RESULTS_DIR="$ROOT_DIR/results"
TEMPLATE="$TASKS_DIR/prompt-template.md"

mkdir -p "$RESULTS_DIR/$CONFIG"

echo "=== Claude Code Review Benchmark ==="
echo "Config: $CONFIG"
echo "Runs: $RUNS"
echo "Model: $MODEL"
echo ""

# Build claude args based on config
CLAUDE_ARGS=("--model" "$MODEL" "--no-session-persistence" "--dangerously-skip-permissions")

# If config is "with-claude-md", use the CLAUDE.md at the project root
if [[ "$CONFIG" == "with-claude-md" ]]; then
  if [[ ! -f "$ROOT_DIR/CLAUDE.md" ]]; then
    echo "Error: CLAUDE.md not found at $ROOT_DIR/CLAUDE.md"
    echo "Copy your CLAUDE.md to the project root before running with --config with-claude-md"
    exit 1
  fi
  CLAUDE_ARGS+=("--append-system-prompt" "$(cat "$ROOT_DIR/CLAUDE.md")")
fi

TASK_DIRS=($(ls -d "$TASKS_DIR"/*/  2>/dev/null | sort))

for run in $(seq 1 "$RUNS"); do
  echo "--- Run $run/$RUNS ---"

  for task_dir in "${TASK_DIRS[@]}"; do
    task_name="$(basename "$task_dir")"
    code_file="$task_dir/code.tsx"

    if [[ ! -f "$code_file" ]]; then
      continue
    fi

    echo -n "  $task_name ... "

    OUTPUT_FILE="$RESULTS_DIR/$CONFIG/run${run}_${task_name}.txt"

    # Build prompt by concatenating template parts around the code
    PROMPT_FILE="$(mktemp)"
    cat > "$PROMPT_FILE" <<'PROMPT_HEADER'
以下の React / Next.js コードをレビューしてください。
バグ、セキュリティ問題、パフォーマンス問題、設計上の問題があれば指摘してください。

指摘は以下の JSON 形式で出力してください。JSON 以外のテキストは不要です。

```json
{
  "findings": [
    {
      "id": "finding-1",
      "severity": "high | medium | low",
      "category": "bug | security | performance | design",
      "line": 0,
      "description": "問題の説明",
      "suggestion": "修正案"
    }
  ]
}
```

レビュー対象コード:

```tsx
PROMPT_HEADER
    cat "$code_file" >> "$PROMPT_FILE"
    echo '```' >> "$PROMPT_FILE"

    # Run claude and capture output + timing
    START_TIME=$(date +%s)
    claude -p "${CLAUDE_ARGS[@]}" < "$PROMPT_FILE" > "$OUTPUT_FILE" 2>/dev/null || true
    END_TIME=$(date +%s)
    ELAPSED=$((END_TIME - START_TIME))
    rm -f "$PROMPT_FILE"

    echo "done (${ELAPSED}s)"
  done

  echo ""
done

echo "=== Benchmark complete ==="
echo "Results saved to: $RESULTS_DIR/$CONFIG/"
echo "Run 'npm run score' to calculate scores."
