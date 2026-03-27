# Claude Code Review Benchmark

Claude Code の設定（CLAUDE.md、agents 等）がコードレビュー品質にどう影響するかを定量計測するベンチマーク。

React / Next.js のバグ入りコード 10 問に対してレビューを実行し、検出率・精度・F1 スコアを算出する。

## Quick Start

```bash
git clone https://github.com/hoppiidev007/claude-code-benchmark.git
cd claude-code-benchmark
npm install

# CLAUDE.md なしでベースライン計測
npm run bench -- --config bare

# 自分の CLAUDE.md を配置して計測
cp /path/to/your/CLAUDE.md ./CLAUDE.md
npm run bench -- --config with-claude-md

# スコア集計
npm run score -- bare
npm run score -- with-claude-md

# 比較レポート出力
npm run report
```

## Prerequisites

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) がインストール済みであること
- Node.js 20+

## Tasks

10 問のバグ入りコードを 3 カテゴリに分類:

| # | Task | Category | Difficulty | Bug |
|---|------|----------|------------|-----|
| 01 | stale-closure | React Bug | Medium | useEffect 依存配列漏れ |
| 02 | race-condition | React Bug | Medium | unmount 後の setState |
| 03 | xss-vulnerability | Security | Easy | dangerouslySetInnerHTML + 未サニタイズ入力 |
| 04 | unsafe-cast | TypeScript | Medium | `as` による unsafe cast |
| 05 | key-prop-misuse | React Bug | Easy | index を key に使用 |
| 06 | unhandled-async | Error Handling | Medium | try-catch なしの async/await |
| 07 | env-var-exposure | Next.js / Security | Hard | NEXT_PUBLIC_ なしの env 参照 |
| 08 | n-plus-one-fetch | Next.js / Performance | Hard | ループ内の個別 fetch |
| 09 | rerender-explosion | React Performance | Medium | Context value のインラインオブジェクト |
| 10 | unauthed-action | Next.js / Security | Hard | Server Action の認証欠如 |

## Scoring

| Metric | Definition |
|--------|-----------|
| **Recall** | 仕込んだバグのうち、正しく検出できた割合 |
| **Precision** | 指摘のうち、実際にバグだった割合 |
| **F1** | Recall と Precision の調和平均 |

採点は `answers/expected.json` のキーワードマッチングで自動判定。

## Options

```bash
# 実行回数を変更（デフォルト: 3）
npm run bench -- --config bare --runs 5

# モデルを指定（デフォルト: sonnet）
npm run bench -- --config bare --model opus
```

## Custom Config

自分独自の設定を計測するには:

```bash
# 例: MCP を追加した設定を計測
npm run bench -- --config my-custom-setup
```

`--config` の値は `results/` 以下のディレクトリ名になる。

## Background

ETH Zurich の論文 ["Evaluating AGENTS.md"](https://arxiv.org/abs/2602.11988)（2026年2月）が CLAUDE.md の効果を SWE-bench で定量計測する方法論を示した。本ベンチマークはその手法を参考に、React / Next.js に特化したツールとして実装したもの。

## Roadmap

- [ ] v0.1: 10 tasks (React / Next.js) — current
- [ ] v0.2: 20-30 tasks (+ backend / API)
- [ ] v0.3: 50+ tasks (multi-language)
- [ ] Agent Teams configuration benchmarking

## License

MIT
