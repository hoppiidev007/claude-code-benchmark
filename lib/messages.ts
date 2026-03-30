/**
 * Project-specific user-facing message constants.
 * All user-visible error messages must reference MESSAGES.
 */
export const MESSAGES = {
  VALIDATION_ERROR: "入力内容に誤りがあります。確認してください。",
  NETWORK_ERROR: "通信エラーが発生しました。しばらくしてから再試行してください。",
  UNAUTHORIZED: "認証が必要です。ログインしてください。",
  NOT_FOUND: "指定されたリソースが見つかりませんでした。",
  SERVER_ERROR: "サーバーエラーが発生しました。しばらくしてから再試行してください。",
  SAVE_SUCCESS: "保存しました。",
  DELETE_SUCCESS: "削除しました。",
  DELETE_CONFIRM: "本当に削除しますか？",
  SUBMIT_SUCCESS: "送信しました。",
  LOADING: "読み込み中...",
} as const;
