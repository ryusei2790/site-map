/**
 * ホストサイトのデザイン（フォント・文字色・背景色・アクセント色）を
 * ブラウザの computed style / CSS 変数 / meta タグから自動検出するモジュール。
 *
 * ここで検出した値は UI アダプタ（react / vue）側で
 * 「明示 props > ホストの --site-map-* 変数 > 検出値 > 内蔵デフォルト」
 * の優先順位でデザイントークンに合成される。
 * DOM に依存する処理と純粋な色計算を分離し、色計算は Node 環境でもテスト可能にしている。
 */

/** RGBA 色（各チャンネル 0-255、alpha 0-1） */
export interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** ホストサイトから検出したテーマトークン（検出できなかった項目は undefined） */
export interface DetectedTheme {
  /** ホストの body のフォントファミリ */
  fontFamily?: string;
  /** ホストの本文テキスト色 */
  textColor?: string;
  /** ホストのページ背景色（body → html の順で不透明なものを探す） */
  backgroundColor?: string;
  /** ホストのアクセント色（CSS 変数 / meta theme-color / リンク色から推定） */
  primaryColor?: string;
}

/**
 * アクセント色の候補として調べる、一般的な CSS 変数名。
 * Tailwind / shadcn / WordPress テーマ等でよく使われる命名を網羅する。
 * 先頭に近いほど優先される。
 */
export const PRIMARY_VAR_CANDIDATES = [
  '--primary',
  '--primary-color',
  '--color-primary',
  '--accent',
  '--accent-color',
  '--color-accent',
  '--brand',
  '--brand-color',
  '--color-brand',
  '--theme-color',
  '--link-color',
] as const;

/**
 * CSS の色文字列を RGBA にパースする。
 * getComputedStyle の戻り値（rgb() / rgba()）と、CSS 変数・meta タグに
 * 書かれがちな #hex / rgb() のモダン空白区切り構文をサポートする。
 * hsl() や `240 10% 3.9%` のような値の断片（shadcn 形式）はパースできないため null を返す。
 */
export function parseCssColor(input: string): RGBA | null {
  const str = input.trim().toLowerCase();
  if (!str) return null;
  if (str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  // #rgb / #rgba / #rrggbb / #rrggbbaa
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(str);
  if (hex) {
    let h = hex[1];
    // 短縮形は各桁を倍にして展開（#abc → #aabbcc）
    if (h.length === 3 || h.length === 4) {
      h = h.split('').map(c => c + c).join('');
    }
    const num = (s: string) => parseInt(s, 16);
    return {
      r: num(h.slice(0, 2)),
      g: num(h.slice(2, 4)),
      b: num(h.slice(4, 6)),
      a: h.length === 8 ? num(h.slice(6, 8)) / 255 : 1,
    };
  }

  // rgb(255, 0, 0) / rgba(255,0,0,.5) / rgb(255 0 0 / 50%)
  const fn = /^rgba?\(([^)]+)\)$/.exec(str);
  if (fn) {
    const parts = fn[1]
      .replace('/', ' ')
      .split(/[\s,]+/)
      .filter(Boolean);
    if (parts.length < 3) return null;

    const channel = (raw: string): number | null => {
      const isPercent = raw.endsWith('%');
      const value = parseFloat(raw);
      if (Number.isNaN(value)) return null;
      return isPercent ? Math.round((value / 100) * 255) : Math.round(value);
    };
    const alpha = (raw: string | undefined): number => {
      if (raw === undefined) return 1;
      const isPercent = raw.endsWith('%');
      const value = parseFloat(raw);
      if (Number.isNaN(value)) return 1;
      return isPercent ? value / 100 : value;
    };

    const r = channel(parts[0]);
    const g = channel(parts[1]);
    const b = channel(parts[2]);
    if (r === null || g === null || b === null) return null;
    return { r, g, b, a: Math.min(1, Math.max(0, alpha(parts[3]))) };
  }

  return null;
}

/**
 * WCAG の相対輝度を計算する（0 = 黒, 1 = 白）。
 * 背景色がダークテーマかどうかの判定に使う。
 */
export function relativeLuminance({ r, g, b }: RGBA): number {
  const linear = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** 色がダーク（輝度 < 0.4）かどうか判定する */
export function isDarkColor(color: RGBA): boolean {
  return relativeLuminance(color) < 0.4;
}

/** ほぼ透明（背景として無効）かどうか判定する */
export function isTransparent(color: RGBA): boolean {
  return color.a < 0.1;
}

/**
 * CSS 変数の値一覧からアクセント色として使える最初の値を選ぶ。
 * DOM 非依存の純関数（getter を注入する）にしてテスト可能にしている。
 *
 * @param getVar - 変数名を受け取り値を返す関数（例: computed style の getPropertyValue）
 */
export function pickColorFromVars(
  getVar: (name: string) => string,
  candidates: readonly string[] = PRIMARY_VAR_CANDIDATES,
): string | undefined {
  for (const name of candidates) {
    const raw = getVar(name).trim();
    if (!raw) continue;
    const color = parseCssColor(raw);
    if (color && !isTransparent(color)) return raw;
  }
  return undefined;
}

/**
 * ホストサイトの computed style からテーマトークンを検出する。
 * SSR 環境（window なし）では空オブジェクトを返す。
 *
 * 検出ロジック：
 * - fontFamily : body の computed font-family
 * - textColor  : body の computed color
 * - background : body → html の順で不透明な background-color を探す
 * - primary    : ① :root の一般的な CSS 変数 → ② meta[name=theme-color]
 *                → ③ 本文リンクの色（テキスト色と異なる場合のみ）の順で推定
 */
export function detectHostTheme(doc?: Document): DetectedTheme {
  if (typeof window === 'undefined') return {};
  const d = doc ?? document;
  const body = d.body;
  if (!body) return {};

  const detected: DetectedTheme = {};
  const bodyStyle = getComputedStyle(body);

  const fontFamily = bodyStyle.fontFamily;
  if (fontFamily) detected.fontFamily = fontFamily;

  const textColor = parseCssColor(bodyStyle.color);
  if (textColor && !isTransparent(textColor)) {
    detected.textColor = bodyStyle.color;
  }

  // 背景：body が透明なら html を見る（多くのサイトは html 側に背景を置く）
  for (const el of [body, d.documentElement]) {
    const bg = getComputedStyle(el).backgroundColor;
    const parsed = parseCssColor(bg);
    if (parsed && !isTransparent(parsed)) {
      detected.backgroundColor = bg;
      break;
    }
  }

  detected.primaryColor = detectPrimaryColor(d, detected.textColor);
  if (detected.primaryColor === undefined) delete detected.primaryColor;

  return detected;
}

/** アクセント色を CSS 変数 → meta theme-color → リンク色の順で推定する */
function detectPrimaryColor(d: Document, textColor?: string): string | undefined {
  // ① :root に定義された一般的なブランド色変数
  const rootStyle = getComputedStyle(d.documentElement);
  const fromVars = pickColorFromVars(name => rootStyle.getPropertyValue(name));
  if (fromVars) return fromVars;

  // ② <meta name="theme-color">（PWA / モバイルブラウザ向けのブランド色）
  const meta = d.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta?.content) {
    const color = parseCssColor(meta.content);
    if (color && !isTransparent(color)) return meta.content;
  }

  // ③ 本文リンクの色。テキスト色と同じ（＝装飾されていない）場合は採用しない
  const text = textColor ? parseCssColor(textColor) : null;
  const anchors = d.querySelectorAll<HTMLAnchorElement>('a[href]');
  const limit = Math.min(anchors.length, 20);
  for (let i = 0; i < limit; i++) {
    const linkColor = getComputedStyle(anchors[i]).color;
    const parsed = parseCssColor(linkColor);
    if (!parsed || isTransparent(parsed)) continue;
    if (text && parsed.r === text.r && parsed.g === text.g && parsed.b === text.b) continue;
    return linkColor;
  }

  return undefined;
}
