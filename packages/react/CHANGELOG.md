# @site-map/react

## 0.4.0

### Minor Changes

- 517991b: UI オプションを追加

  - `defaultExpanded`: 初期表示でツリーの全階層を展開する
  - `showScrollProgress`（デフォルト true）: ページのスクロール進捗をアイコンの円形リングとパネルヘッダーの % バッジに表示する
  - `hideOnMobile`: モバイル幅でウィジェットを非表示にする（true = 768px 以下、数値でブレークポイント指定可）

## 0.3.1

### Patch Changes

- Updated dependencies [1ce6ce2]
  - @site-map/core@0.3.1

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

### Patch Changes

- Updated dependencies [38d7d78]
  - @site-map/core@0.3.0

## 0.2.0

### Minor Changes

- v0.2.0: add IndexedDB cache, Web Worker + Comlink, Vue 3 adapter

### Patch Changes

- Updated dependencies
  - @site-map/core@0.2.0
