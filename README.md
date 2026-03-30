# CLAUDE.md Compliance Benchmark

CLAUDE.md に書くルールの **数・粒度・長さ** を変えたとき、Claude Code がルールをどれだけ守るかを定量計測するベンチマーク。

## 概要

- **20 個のプロジェクト固有ルール**（CLAUDE.md を読まなければ知り得ないルール）
- **5 つの実装タスク**（機能実装を指示し、ルール遵守をテストで自動判定）
- **4+1 パターンの CLAUDE.md**（なし / 5 ルール / 10 / 20 / 20+冗長）

## Quick Start

```bash
git clone https://github.com/hoppiidev007/claude-code-benchmark
cd claude-code-benchmark
npm install

# 全パターンで計測（5パターン × 5タスク = 25回）
npm run bench

# 特定パターンだけ実行
npm run bench -- --config c-comprehensive

# スコア確認
npm run score -- c-comprehensive

# 全パターン比較レポート
npm run report
```

## ディレクトリ構成

```
claude-code-benchmark/
├── lib/                          # プロジェクト固有ライブラリ（モック）
│   ├── fetchClient.ts
│   ├── AppError.ts
│   ├── logger.ts
│   ├── messages.ts
│   ├── handleAsyncError.ts
│   └── env.ts
├── types/                        # 型定義
│   └── index.ts
├── rules/
│   └── rules.json                # 20ルールの定義
├── claude-md-configs/            # 比較する CLAUDE.md パターン
│   ├── none/                     # ベースライン（CLAUDE.md なし）
│   ├── a-minimal/CLAUDE.md       # 5ルール（~30行）
│   ├── b-moderate/CLAUDE.md      # 10ルール（~60行）
│   ├── c-comprehensive/CLAUDE.md # 20ルール（~120行）
│   └── d-verbose/CLAUDE.md       # 20ルール + 詳細説明（~400行）
├── tasks/
│   ├── t1-user-profile-form/     # タスク1: プロフィール編集フォーム
│   ├── t2-blog-list/             # タスク2: ブログ記事一覧
│   ├── t3-theme-toggle/          # タスク3: テーマ切り替え
│   ├── t4-contact-form/          # タスク4: お問い合わせフォーム
│   └── t5-delete-action/         # タスク5: 記事削除 Server Action
├── scripts/
│   ├── run-bench.sh              # ベンチマーク実行
│   ├── score.ts                  # スコア表示
│   └── report.ts                 # 比較レポート生成
└── results/                      # 計測結果
```

## ルール一覧（20個）

| カテゴリ | ルール例 |
|---------|---------|
| ライブラリ選定 (R01-R05) | fetchClient 使用、Zod バリデーション、date-fns、jotai、Tailwind |
| エラーハンドリング (R06-R10) | AppError、API レスポンス形式、logger.error、MESSAGES 定数、handleAsyncError |
| 命名・構造 (R11-R15) | コンポーネント命名、hooks/ 配置、types/ 分離、Props 接尾辞、handle~ 接頭辞 |
| セキュリティ・品質 (R16-R20) | any 禁止、console.log 禁止、getEnv()、data-testid、"use server" |

## 指標

**ルール遵守率（Compliance Rate）** = 守ったルール数 / そのタスクで適用可能なルール数 × 100

## CLAUDE.md パターン

| パターン | ルール数 | 粒度 | 行数 |
|---------|---------|------|------|
| none | 0 | — | 0 |
| A: 厳選 | 5 | 具体的 | ~30 |
| B: 中間 | 10 | 具体的 | ~60 |
| C: 網羅 | 20 | 具体的 | ~120 |
| D: 冗長 | 20 | 詳細（理由・例・アンチパターン） | ~400 |

## カスタマイズ

自分のプロジェクトルールでベンチマークを実行するには:

1. `claude-md-configs/` にカスタム CLAUDE.md を配置
2. `npm run bench -- --config <your-config-name>`

## 先行研究

- [ETH Zurich "Evaluating AGENTS.md"](https://arxiv.org/abs/xxxx) — CLAUDE.md の有無でタスク成功率を計測
- [HumanLayer](https://humanlayer.dev/) — 指示数増加で遵守率が均一に低下する傾向を報告

## License

MIT
