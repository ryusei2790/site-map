---
"@site-map/core": patch
---

fix: sitemap.xml が本番の正規ドメインで書かれている場合に、localhost や Vercel プレビュー環境で全 URL がオリジン不一致で除外されツリーが空になる問題を修正。SitemapAdapter がエントリのオリジンを閲覧中の baseUrl に揃えるようにした

feat: StaticAdapter が相対パス（例: "/blog/post-1"）を baseUrl 基準で解決するようになり、どのオリジンでも同じ staticUrls 指定が使えるようになった
