import { describe, it, expect } from 'vitest';
import { rebaseToBaseOrigin, normalizePath } from '../builders/pathUtils.js';

describe('rebaseToBaseOrigin', () => {
  it('オリジンが異なる URL を baseUrl のオリジンに付け替える', () => {
    expect(
      rebaseToBaseOrigin('https://frural.jp/blog/post-1', 'http://localhost:3000')
    ).toBe('http://localhost:3000/blog/post-1');
  });

  it('同一オリジンの URL はそのまま返す', () => {
    expect(
      rebaseToBaseOrigin('https://example.com/about', 'https://example.com')
    ).toBe('https://example.com/about');
  });

  it('クエリ文字列を維持する', () => {
    expect(
      rebaseToBaseOrigin('https://prod.example.com/search?q=a', 'https://preview.vercel.app')
    ).toBe('https://preview.vercel.app/search?q=a');
  });

  it('不正な URL はそのまま返す', () => {
    expect(rebaseToBaseOrigin('not-a-url', 'https://example.com')).toBe('not-a-url');
  });
});

describe('normalizePath', () => {
  it('rebase 後の URL は localhost baseUrl でもパスに正規化できる', () => {
    const rebased = rebaseToBaseOrigin('https://frural.jp/blog/', 'http://localhost:3000');
    expect(normalizePath(rebased, 'http://localhost:3000')).toBe('/blog');
  });
});

describe('StaticAdapter の相対パス解決', () => {
  it('相対パスを baseUrl 基準の絶対 URL に解決する', async () => {
    const { StaticAdapter } = await import('../adapters/static.js');
    const adapter = new StaticAdapter();
    const entries = await adapter.fetch({
      baseUrl: 'http://localhost:3000',
      staticUrls: [
        { url: '/blog/post-1', title: 'Post 1' },
        { url: 'https://other.example.com/abs', title: 'Abs' },
      ],
    });
    expect(entries[0].url).toBe('http://localhost:3000/blog/post-1');
    expect(entries[1].url).toBe('https://other.example.com/abs');
  });
});
