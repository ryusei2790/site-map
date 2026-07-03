/**
 * URL を baseUrl からの相対パスに正規化する。
 * 末尾スラッシュを除去し、異なるオリジンの URL は空文字列を返す。
 */
export function normalizePath(url: string, baseUrl: string): string {
  try {
    const urlObj = new URL(url);
    const baseObj = new URL(baseUrl);

    if (urlObj.origin !== baseObj.origin) return '';

    let path = urlObj.pathname;
    // ルート以外の末尾スラッシュを除去（"/blog/" → "/blog"）
    if (path !== '/' && path.endsWith('/')) {
      path = path.slice(0, -1);
    }
    return path;
  } catch {
    return '';
  }
}

/**
 * パス文字列をセグメント配列に分解する。
 * "/docs/api/core" → ["docs", "api", "core"]
 */
export function getPathSegments(path: string): string[] {
  return path.split('/').filter(Boolean);
}

/**
 * ベース URL を正規化（末尾スラッシュを除去）する。
 */
export function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/$/, '');
}

/**
 * URL のオリジンを baseUrl のオリジンに付け替える（パス・クエリは維持）。
 *
 * sitemap.xml は本番の正規ドメイン（例: https://example.com/...）で書かれることが多く、
 * localhost やプレビュー環境（*.vercel.app 等）から閲覧すると
 * オリジン不一致で全 URL が除外されてしまう。
 * sitemap 仕様上エントリは同一ホスト由来なので、取得元 baseUrl のオリジンに
 * 揃えることでどの閲覧環境でもツリーを構築できるようにする。
 */
export function rebaseToBaseOrigin(url: string, baseUrl: string): string {
  try {
    const urlObj = new URL(url);
    const baseObj = new URL(baseUrl);
    if (urlObj.origin === baseObj.origin) return url;
    return baseObj.origin + urlObj.pathname + urlObj.search;
  } catch {
    return url;
  }
}
