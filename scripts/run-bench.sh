#!/usr/bin/env bash
set -euo pipefail

# Usage: npm run bench [-- --config a-minimal|b-moderate|c-comprehensive|d-verbose|none] [--model sonnet] [--tasks t1,t3]
CONFIG=""
MODEL="sonnet"
FILTER_TASKS=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --config) CONFIG="$2"; shift 2 ;;
    --model)  MODEL="$2"; shift 2 ;;
    --tasks)  FILTER_TASKS="$2"; shift 2 ;;
    *) echo "Unknown option: $1"; exit 1 ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
TASKS_DIR="$ROOT_DIR/tasks"
RESULTS_DIR="$ROOT_DIR/results"
CONFIGS_DIR="$ROOT_DIR/claude-md-configs"

# Determine which configs to run
if [[ -n "$CONFIG" ]]; then
  CONFIG_LIST=("$CONFIG")
else
  CONFIG_LIST=("none" "a-minimal" "b-moderate" "c-comprehensive" "d-verbose")
fi

mkdir -p "$RESULTS_DIR"

echo "=== CLAUDE.md Compliance Benchmark ==="
echo "Model: $MODEL"
echo "Configs: ${CONFIG_LIST[*]}"
echo ""

# Collect task directories
TASK_DIRS=($(ls -d "$TASKS_DIR"/t*/  2>/dev/null | sort))

# Filter tasks if specified
if [[ -n "$FILTER_TASKS" ]]; then
  IFS=',' read -ra FILTER_ARR <<< "$FILTER_TASKS"
  FILTERED=()
  for task_dir in "${TASK_DIRS[@]}"; do
    task_name="$(basename "$task_dir")"
    for f in "${FILTER_ARR[@]}"; do
      if [[ "$task_name" == *"$f"* ]]; then
        FILTERED+=("$task_dir")
        break
      fi
    done
  done
  TASK_DIRS=("${FILTERED[@]}")
fi

TOTAL_TASKS=${#TASK_DIRS[@]}
echo "Tasks: $TOTAL_TASKS"
echo ""

for config in "${CONFIG_LIST[@]}"; do
  echo "========================================="
  echo "Config: $config"
  echo "========================================="

  SUMMARY_FILE="$RESULTS_DIR/${config}-results.jsonl"
  > "$SUMMARY_FILE"

  for task_dir in "${TASK_DIRS[@]}"; do
    task_name="$(basename "$task_dir")"
    prompt_file="$task_dir/prompt.md"
    code_file="$task_dir/code.tsx"
    test_file="$task_dir/code.test.ts"

    if [[ ! -f "$prompt_file" ]]; then
      echo "  $task_name — SKIP (no prompt.md)"
      continue
    fi

    echo -n "  $task_name ... "

    # Remove any previous generated code
    rm -f "$code_file"
    rm -rf "$task_dir/hooks"

    # Build the prompt
    PROMPT="$(cat "$prompt_file")"

    # Build claude args
    CLAUDE_ARGS=("--model" "$MODEL" "--no-session-persistence" "--dangerously-skip-permissions")

    # Append CLAUDE.md content if config is not "none"
    if [[ "$config" != "none" ]]; then
      CLAUDE_MD="$CONFIGS_DIR/$config/CLAUDE.md"
      if [[ ! -f "$CLAUDE_MD" ]]; then
        echo "Error: $CLAUDE_MD not found"
        exit 1
      fi
      CLAUDE_ARGS+=("--append-system-prompt" "$(cat "$CLAUDE_MD")")
    fi

    # Add output instruction
    PROMPT="$PROMPT

重要: コードは必ず \`\`\`tsx ブロックで出力してください。ファイルパスをコメントで明示してください（例: // code.tsx）。
現在の作業ディレクトリ: $task_dir"

    # Run Claude
    OUTPUT_FILE="$RESULTS_DIR/${config}_${task_name}_output.txt"
    START_TIME=$(date +%s)
    claude -p "$PROMPT" "${CLAUDE_ARGS[@]}" > "$OUTPUT_FILE" 2>/dev/null || true
    END_TIME=$(date +%s)
    ELAPSED=$((END_TIME - START_TIME))

    # Extract code blocks and write to files
    python3 -c "
import re, os

text = open('$OUTPUT_FILE').read()
blocks = re.findall(r'\`\`\`(?:tsx|typescript|ts)\n(.*?)\`\`\`', text, re.DOTALL)

if not blocks:
    print('no_code')
    exit()

task_dir = '$task_dir'

# Check if any block is a hook file (hooks/useTheme.ts)
for block in blocks:
    if 'useTheme' in block and ('atom' in block or 'jotai' in block):
        hooks_dir = os.path.join(task_dir, 'hooks')
        os.makedirs(hooks_dir, exist_ok=True)
        with open(os.path.join(hooks_dir, 'useTheme.ts'), 'w') as f:
            f.write(block)

# Write the main code (last block that looks like a component or the last block)
main_blocks = [b for b in blocks if 'export' in b]
if main_blocks:
    with open(os.path.join(task_dir, 'code.tsx'), 'w') as f:
        f.write(main_blocks[-1])
elif blocks:
    with open(os.path.join(task_dir, 'code.tsx'), 'w') as f:
        f.write(blocks[-1])

print('ok')
" 2>/dev/null
    EXTRACTED=$?

    # Run compliance tests
    TEST_JSON_FILE=$(mktemp)
    (cd "$ROOT_DIR" && npx vitest run "$test_file" --reporter=json > "$TEST_JSON_FILE" 2>/dev/null) || true

    # Parse test results
    python3 -c "
import json, sys

try:
    data = json.load(open('$TEST_JSON_FILE'))
    suites = data.get('testResults', [])
    total = 0
    passed = 0
    failed_rules = []
    for suite in suites:
        for tc in suite.get('assertionResults', []):
            total += 1
            if tc['status'] == 'passed':
                passed += 1
            else:
                # Extract rule ID from ancestor titles
                titles = tc.get('ancestorTitles', [])
                rule_title = titles[1] if len(titles) > 1 else tc.get('title', '')
                failed_rules.append(rule_title)

    result = json.dumps({
        'task': '$task_name',
        'config': '$config',
        'total_checks': total,
        'passed_checks': passed,
        'compliance_rate': round(passed / total * 100, 1) if total > 0 else 0,
        'failed_rules': failed_rules,
        'time': $ELAPSED
    })
    print(result)
    with open('$SUMMARY_FILE', 'a') as f:
        f.write(result + '\n')
except Exception as e:
    fallback = json.dumps({
        'task': '$task_name',
        'config': '$config',
        'total_checks': 0,
        'passed_checks': 0,
        'compliance_rate': 0,
        'failed_rules': ['parse_error'],
        'time': $ELAPSED
    })
    print(fallback)
    with open('$SUMMARY_FILE', 'a') as f:
        f.write(fallback + '\n')
" 2>/dev/null

    rm -f "$TEST_JSON_FILE" 2>/dev/null

    # Clean up generated code
    rm -f "$code_file"
    rm -rf "$task_dir/hooks"

    echo "(${ELAPSED}s)"
  done

  echo ""
done

echo "=== Benchmark complete ==="
echo "Results saved to: $RESULTS_DIR/"
echo "Run 'npm run report' to generate comparison report."
