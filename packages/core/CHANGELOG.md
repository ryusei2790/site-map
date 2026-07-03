# @site-map/core

## 0.3.1

### Patch Changes

- 1ce6ce2: fix: sitemap.xml が本番の正規ドメインで書かれている場合に、localhost や Vercel プレビュー環境で全 URL がオリジン不一致で除外されツリーが空になる問題を修正。SitemapAdapter がエントリのオリジンを閲覧中の baseUrl に揃えるようにした

  feat: StaticAdapter が相対パス（例: "/blog/post-1"）を baseUrl 基準で解決するようになり、どのオリジンでも同じ staticUrls 指定が使えるようになった

## 0.3.0

### Minor Changes

- 38d7d78: Adaptive theming: ホストサイトのデザイン自動継承とモダン UI 刷新

  - core: `detectHostTheme()` を追加。ホストページの computed style / CSS 変数 /
    meta theme-color からフォント・文字色・背景色・アクセント色を検出する
  - core: `ThemeOptions` に `inherit`（デフォルト true）と `borderRadius` を追加
  - react/vue: デザイントークンを CSS カスタムプロパティ化。優先順位は
    「theme props > ホストの `--site-map-*` 変数 > 自動検出 > 内蔵デフォルト」
  - react/vue: UI をモダン化（ガラス調パネル・color-mix 派生色・ダークモード自動対応・
    ローディングスケルトン・ページ数バッジ・SVG シェブロン・アイコン開閉モーフ・
    prefers-reduced-motion 対応）

## 0.2.0

### Minor Changes

- v0.2.0: add IndexedDB cache, Web Worker + Comlink, Vue 3 adapter
