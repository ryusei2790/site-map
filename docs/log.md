# Log

> 作成日: 2026-07-03

作業履歴・決定事項・つまずきポイントを時系列で記録する。

## 2026-07-03

- 初期化: CLAUDE.md と docs/ テンプレを自動生成
- **アダプティブテーマ機能を実装**（どのサイトに置いてもデザインが馴染むようにする要望に対応）
  - core に `theme/index.ts` を新設：`detectHostTheme()` がホストの computed style / `:root` CSS 変数（`--primary` 等11候補）/ `meta[name=theme-color]` / リンク色からフォント・文字色・背景色・アクセント色を検出。色パース・輝度計算は DOM 非依存の純関数に分離し vitest でテスト（16件追加、計24件パス）
  - `ThemeOptions` に `inherit`（デフォルト true）・`borderRadius` を追加
  - react の `panel.css.ts` を CSS カスタムプロパティベースに全面刷新。トークン優先順位は「props > ホストの `--site-map-*` 変数 > 検出値 > 内蔵デフォルト（prefers-color-scheme 対応）」。派生色（hover/border/muted 等）は `color-mix()` で導出し、非対応ブラウザには静的フォールバックを併記
  - UI モダン化：ガラス調パネル（backdrop-filter）・ページ数バッジ・クローズボタン・ローディングスケルトン・SVG シェブロン・アイコン開閉モーフ・prefers-reduced-motion 対応
  - vue アダプタも同一トークン体系に統一
  - **決定事項**: カスタムプロパティは `all: initial` の影響を受けず Shadow DOM を貫通する性質を利用し、ホスト側 `--site-map-*` 変数での上書き経路を提供
  - 検証: 全パッケージ build / test / typecheck パス。demo-next + Playwright でライトサイト（青継承）・ダークサイト（紫継承）両方のスクリーンショット確認済み
  - 未コミット（ユーザー確認待ち）。changeset 追加済み（3パッケージ minor）

- **v0.3.0 リリース完了**（PR #5 → main マージ → changesets publish）
  - CI が以前から壊れていた問題を2件修正: ① a15b6fb の依存変更に pnpm-lock.yaml が未同期（frozen-lockfile エラー） ② demo-next の `next lint` が ESLint 未設定で対話プロンプト待ちになり失敗 → `tsc --noEmit` に変更
  - npm 公開: @site-map/core / react / vue すべて 0.3.0
  - demo-next の依存も ^0.3.0 に自動更新（changesets）
