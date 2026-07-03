---
"@site-map/core": minor
"@site-map/react": minor
"@site-map/vue": minor
---

Adaptive theming: ホストサイトのデザイン自動継承とモダン UI 刷新

- core: `detectHostTheme()` を追加。ホストページの computed style / CSS 変数 /
  meta theme-color からフォント・文字色・背景色・アクセント色を検出する
- core: `ThemeOptions` に `inherit`（デフォルト true）と `borderRadius` を追加
- react/vue: デザイントークンを CSS カスタムプロパティ化。優先順位は
  「theme props > ホストの `--site-map-*` 変数 > 自動検出 > 内蔵デフォルト」
- react/vue: UI をモダン化（ガラス調パネル・color-mix 派生色・ダークモード自動対応・
  ローディングスケルトン・ページ数バッジ・SVG シェブロン・アイコン開閉モーフ・
  prefers-reduced-motion 対応）
