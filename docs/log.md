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

- **frural.jp への導入 + v0.3.1 / v0.4.0 リリース**
  - frural（Next.js 16 / React 19）に導入: `app/sitemap.ts`（SEO 兼用）+ `components/SiteMapWidget.tsx` + layout 組み込み。ページ一覧は Server Component で site-data から生成し staticUrls で渡す（日本語タイトル表示・記事追加に自動追従・本文はクライアントに送らない）
  - v0.3.1（PR #6）: 正規ドメインで書かれた sitemap.xml が localhost/プレビューでオリジン不一致になり空ツリーになるバグを修正（SitemapAdapter がオリジンを baseUrl に付け替え）。StaticAdapter の相対パス対応も追加
  - v0.4.0（PR #7）: UI オプション追加 — defaultExpanded（全階層展開）/ showScrollProgress（アイコンリング + ヘッダー % バッジ、rAF スロットリング）/ hideOnMobile（768px 以下非表示、数値指定可）
  - **注意**: 空ツリーは LocalStorage に TTL 30分でキャッシュされる。検証時は `site-map:` キーの削除が必要
  - vue アダプタは新 UI オプション未対応（今後の課題）

## 2026-12-02

- **デモサイト（Vercel の demo-next）を停止**（持ち主の指示「消して。リポジトリはgithubにあるから何かあったら上げ直せばいいもんね？」）
  - 個人アカウント（チーム ryusei-uedas-projects）の Vercel プロジェクト demo-next（Root Directory `apps/demo-next`、2026-06-16 作成）を削除。直近のデプロイ2回は Error のまま放置されていた。https://demo-next-blush.vercel.app は 404 に
  - リポの Website 欄（https://demo-next-blush.vercel.app）を空にした。README にはデモの URL は無かった（`## デモ` は図だけ）ので変更なし
  - Vercel に環境変数は無かった。コードは `apps/demo-next` にそのまま残している
  - 上げ直すとき: Vercel で New Project → このリポを選ぶ → Root Directory を `apps/demo-next`（Framework: Next.js）→ Deploy。環境変数は不要。URL は前と同じ `demo-next-blush` にはならないかもしれないので、Website 欄は新しい URL で入れ直す
