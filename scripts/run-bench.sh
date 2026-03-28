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

mkdir -p "$RESULTS_DIR/$CONFIG"

echo "=== Claude Code Bug-Fix Benchmark ==="
echo "Config: $CONFIG"
echo "Runs: $RUNS"
echo "Model: $MODEL"
echo ""

TASK_DIRS=($(ls -d "$TASKS_DIR"/*/  2>/dev/null | sort))

TOTAL_TASKS=${#TASK_DIRS[@]}
SUMMARY_FILE="$RESULTS_DIR/${CONFIG}-results.jsonl"
> "$SUMMARY_FILE"

for run in $(seq 1 "$RUNS"); do
  echo "--- Run $run/$RUNS ---"
  PASSED=0
  FAILED=0

  for task_dir in "${TASK_DIRS[@]}"; do
    task_name="$(basename "$task_dir")"
    code_file="$task_dir/code.tsx"
    test_file="$task_dir/code.test.tsx"
    prompt_file="$task_dir/prompt.md"

    if [[ ! -f "$code_file" ]] || [[ ! -f "$test_file" ]]; then
      continue
    fi

    echo -n "  $task_name ... "

    # Backup original buggy code
    cp "$code_file" "$code_file.bak"

    # Build the prompt
    PROMPT="$(cat "$prompt_file")

code.tsx:
\`\`\`tsx
$(cat "$code_file")
\`\`\`

code.test.tsx:
\`\`\`tsx
$(cat "$test_file")
\`\`\`"

    # Build claude args
    CLAUDE_ARGS=("--model" "$MODEL" "--no-session-persistence" "--dangerously-skip-permissions")

    # If config is "with-claude-md", append CLAUDE.md content to system prompt
    if [[ "$CONFIG" == "with-claude-md" ]]; then
      if [[ ! -f "$ROOT_DIR/CLAUDE.md" ]]; then
        echo "Error: CLAUDE.md not found"
        exit 1
      fi
      CLAUDE_ARGS+=("--append-system-prompt" "$(cat "$ROOT_DIR/CLAUDE.md")")
    fi

    # Run Claude to fix the code
    OUTPUT_FILE="$RESULTS_DIR/$CONFIG/run${run}_${task_name}_output.txt"
    START_TIME=$(date +%s)
    claude -p "$PROMPT" "${CLAUDE_ARGS[@]}" > "$OUTPUT_FILE" 2>/dev/null || true
    END_TIME=$(date +%s)
    ELAPSED=$((END_TIME - START_TIME))

    # Extract fixed code from Claude's output (find last ```tsx block)
    FIXED_CODE=$(python3 -c "
import re, sys
text = open('$OUTPUT_FILE').read()
# Find all tsx/typescript code blocks
blocks = re.findall(r'\`\`\`(?:tsx|typescript)\n(.*?)\`\`\`', text, re.DOTALL)
if blocks:
    print(blocks[-1])
else:
    # Try without language specifier
    blocks = re.findall(r'\`\`\`\n(.*?)\`\`\`', text, re.DOTALL)
    if blocks:
        print(blocks[-1])
    else:
        print('')
" 2>/dev/null || echo "")

    RESULT="fail"
    if [[ -n "$FIXED_CODE" ]]; then
      # Replace code.tsx with fixed version (in-place)
      echo "$FIXED_CODE" > "$code_file"

      # Run the test (vitest can now find it via tasks/**/code.test.tsx)
      TEST_OUTPUT=$(cd "$ROOT_DIR" && npx vitest run "$test_file" --reporter=json 2>&1 || true)

      # Check if tests passed
      if echo "$TEST_OUTPUT" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    if data.get('success', False):
        sys.exit(0)
    sys.exit(1)
except:
    sys.exit(1)
" 2>/dev/null; then
        RESULT="pass"
        ((PASSED++)) || true
      else
        ((FAILED++)) || true
      fi
    else
      ((FAILED++)) || true
    fi

    # Record result
    echo "{\"run\":$run,\"task\":\"$task_name\",\"result\":\"$RESULT\",\"time\":$ELAPSED,\"config\":\"$CONFIG\"}" >> "$SUMMARY_FILE"

    # Restore original buggy code
    mv "$code_file.bak" "$code_file"

    if [[ "$RESULT" == "pass" ]]; then
      echo "PASS (${ELAPSED}s)"
    else
      echo "FAIL (${ELAPSED}s)"
    fi
  done

  echo ""
  echo "  Results: $PASSED/$TOTAL_TASKS passed"
  echo ""
done

echo "=== Benchmark complete ==="
echo "Results saved to: $SUMMARY_FILE"
echo "Run 'npm run score -- $CONFIG' to calculate scores."
