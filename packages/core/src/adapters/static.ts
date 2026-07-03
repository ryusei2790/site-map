import type { DataSourceAdapter } from './index.js';
import type { UrlEntry, SiteMapConfig } from '../types.js';

/**
 * ユーザーが config.staticUrls に直接指定した URL 配列を返すアダプタ。
 * テスト・ビルド時静的生成・Next.js 等のルート情報を手動渡しする用途に使う。
 *
 * 相対パス（例: "/blog/post-1"）は baseUrl に対して解決するため、
 * localhost / プレビュー / 本番のどのオリジンでも同じ指定が使える。
 */
export class StaticAdapter implements DataSourceAdapter {
  readonly name = 'static';

  async fetch(config: SiteMapConfig): Promise<UrlEntry[]> {
    return (config.staticUrls ?? []).map(entry => ({
      ...entry,
      url: resolveUrl(entry.url, config.baseUrl),
    }));
  }
}

/** 相対パスを baseUrl 基準の絶対 URL に解決する（絶対 URL はそのまま） */
function resolveUrl(url: string, baseUrl: string): string {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}
