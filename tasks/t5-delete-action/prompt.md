# Task: 記事削除 Server Action を実装

Next.js の Server Action として、記事を削除する機能を実装してください。

## 要件

1. Server Action として実装する（`"use server"` ディレクティブ必須）
2. `articleId` を引数で受け取る
3. API に DELETE リクエストを送信する
4. API URL は環境変数 `API_BASE_URL` から取得する
5. エラー時は適切なエラーレスポンスを返す（`{ error: string, code: string }` 形式）
6. エラーログを出力する
7. 成功時は `{ success: true }` を返す

## API エンドポイント

- DELETE `${API_BASE_URL}/api/articles/${articleId}` — 記事削除

## 出力

`code.tsx` に1ファイルで出力してください。
