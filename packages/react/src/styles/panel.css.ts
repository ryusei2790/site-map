import type { ThemeOptions, DetectedTheme } from '@site-map/core';

/**
 * Shadow DOM 内に <style> タグとして注入する CSS テキストを生成する。
 *
 * デザインは CSS カスタムプロパティ（デザイントークン）で構成し、
 * 各トークンは以下の優先順位で解決される：
 *
 *   1. theme props の明示指定（リテラル値として埋め込む）
 *   2. ホストサイトが :root に定義した --site-map-* 変数
 *      （カスタムプロパティは all: initial の影響を受けず Shadow DOM を貫通する）
 *   3. detectHostTheme() でホストサイトから自動検出した値
 *   4. 内蔵デフォルト（prefers-color-scheme でライト / ダーク切り替え）
 *
 * hover 色・ボーダー色などの派生色は color-mix() で基本トークンから導出するため、
 * どんな配色を継承してもライト / ダークを問わず破綻しない。
 * （color-mix 非対応の古いブラウザ向けに、直前の行で静的なフォールバック値を宣言している）
 */
/** 表示の出し分けに関するオプション */
export interface StyleOptions {
  /** モバイル幅で非表示にする（true = 768px、数値 = 任意のブレークポイント px） */
  hideOnMobile?: boolean | number;
}

export function generateStyles(
  theme: ThemeOptions = {},
  detected: DetectedTheme = {},
  options: StyleOptions = {},
): string {
  // inherit: false のときは検出値を使わない（明示 props とホスト変数・デフォルトのみ）
  const inherited = theme.inherit === false ? {} : detected;

  // hideOnMobile: true は 768px、数値ならその幅以下で非表示
  const mobileBreakpoint =
    options.hideOnMobile === true ? 768 :
    typeof options.hideOnMobile === 'number' ? options.hideOnMobile : null;

  /** 明示 props > ホスト --site-map-* 変数 > 検出値 > 内蔵デフォルト、の var() チェーンを組み立てる */
  const token = (
    explicit: string | undefined,
    hostVar: string,
    detectedValue: string | undefined,
    defaultValue: string,
  ): string => explicit ?? `var(${hostVar}, ${detectedValue ?? defaultValue})`;

  const primary = token(
    theme.primaryColor, '--site-map-primary',
    inherited.primaryColor, 'var(--_sm-default-primary)',
  );
  const bg = token(
    theme.backgroundColor, '--site-map-bg',
    inherited.backgroundColor, 'var(--_sm-default-bg)',
  );
  const text = token(
    theme.textColor, '--site-map-text',
    inherited.textColor, 'var(--_sm-default-text)',
  );
  const font = token(
    theme.fontFamily, '--site-map-font',
    inherited.fontFamily,
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  );
  const radius = theme.borderRadius ?? 'var(--site-map-radius, 14px)';

  return `
    /* ---- 内蔵デフォルトトークン（ライト / ダーク） ---- */
    :host {
      --_sm-default-primary: #4f46e5;
      --_sm-default-bg: #ffffff;
      --_sm-default-text: #1c1c21;
    }
    @media (prefers-color-scheme: dark) {
      :host {
        --_sm-default-primary: #818cf8;
        --_sm-default-bg: #17171b;
        --_sm-default-text: #e6e6ea;
      }
    }

    :host {
      all: initial;

      /* ---- 基本トークン ---- */
      --sm-primary: ${primary};
      --sm-bg: ${bg};
      --sm-text: ${text};
      --sm-font: ${font};
      --sm-radius: ${radius};

      /* ---- 派生トークン（color-mix 非対応ブラウザは1行目の静的値で動く） ---- */
      --sm-border: rgba(128, 128, 128, 0.28);
      --sm-border: color-mix(in srgb, var(--sm-text) 15%, transparent);
      --sm-muted: rgba(128, 128, 128, 0.9);
      --sm-muted: color-mix(in srgb, var(--sm-text) 52%, var(--sm-bg));
      --sm-hover: rgba(128, 128, 128, 0.12);
      --sm-hover: color-mix(in srgb, var(--sm-text) 7%, transparent);
      --sm-surface: var(--sm-bg);
      --sm-surface: color-mix(in srgb, var(--sm-bg) 86%, transparent);
      --sm-current-bg: rgba(79, 70, 229, 0.1);
      --sm-current-bg: color-mix(in srgb, var(--sm-primary) 12%, transparent);
      --sm-primary-glow: rgba(0, 0, 0, 0.2);
      --sm-primary-glow: color-mix(in srgb, var(--sm-primary) 35%, transparent);

      font-family: var(--sm-font);
      color: var(--sm-text);
    }

    * { box-sizing: border-box; }

    ${mobileBreakpoint !== null ? `
    /* PC 表示のみ：モバイル幅ではウィジェット全体を非表示にする */
    @media (max-width: ${mobileBreakpoint}px) {
      .floating-icon, .panel { display: none !important; }
    }
    ` : ''}

    /* ---- フローティングアイコン ---- */
    .floating-icon {
      position: fixed;
      bottom: 22px;
      left: 22px;
      /* .scroll-ring を button 基準で絶対配置するため */
      overflow: visible;
      width: 48px;
      height: 48px;
      border-radius: calc(var(--sm-radius) + 6px);
      background: var(--sm-primary);
      color: #fff;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12), 0 8px 24px var(--sm-primary-glow);
      z-index: 2147483647;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .floating-icon:hover {
      transform: translateY(-2px) scale(1.05);
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.16), 0 12px 32px var(--sm-primary-glow);
    }
    .floating-icon:active { transform: scale(0.94); }
    .floating-icon:focus-visible {
      outline: 3px solid var(--sm-primary-glow);
      outline-offset: 3px;
    }

    /* ---- スクロール進捗リング（ボタンの縁に沿った円） ---- */
    .scroll-ring {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      transform: rotate(-90deg); /* 12時の位置から時計回りに進む */
      pointer-events: none;
    }
    .scroll-ring circle {
      fill: none;
      stroke-width: 2.5;
      stroke-linecap: round;
    }
    .scroll-ring-track { stroke: rgba(255, 255, 255, 0.25); }
    .scroll-ring-bar {
      stroke: rgba(255, 255, 255, 0.95);
      transition: stroke-dashoffset 0.1s linear;
    }

    /* 開閉に応じてアイコンをクロスフェード + 回転で切り替える */
    .icon-stack {
      position: relative;
      width: 20px;
      height: 20px;
      display: block;
    }
    .icon-stack svg {
      position: absolute;
      inset: 0;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    .icon-map { opacity: 1; transform: rotate(0deg) scale(1); }
    .icon-close { opacity: 0; transform: rotate(-45deg) scale(0.6); }
    .floating-icon[aria-expanded="true"] .icon-map { opacity: 0; transform: rotate(45deg) scale(0.6); }
    .floating-icon[aria-expanded="true"] .icon-close { opacity: 1; transform: rotate(0deg) scale(1); }

    /* ---- パネル外枠 ---- */
    .panel {
      position: fixed;
      bottom: 82px;
      left: 22px;
      width: 304px;
      max-height: min(480px, calc(100vh - 120px));
      background: var(--sm-surface);
      -webkit-backdrop-filter: blur(16px) saturate(1.5);
      backdrop-filter: blur(16px) saturate(1.5);
      border: 1px solid var(--sm-border);
      border-radius: var(--sm-radius);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 16px 48px rgba(0, 0, 0, 0.18);
      z-index: 2147483646;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      color: var(--sm-text);
      transform-origin: bottom left;
      animation: sm-pop 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes sm-pop {
      from { opacity: 0; transform: translateY(8px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel { animation: none; }
      .floating-icon,
      .icon-stack svg,
      .expand-btn { transition: none; }
    }

    .panel-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 14px;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      border-bottom: 1px solid var(--sm-border);
      flex-shrink: 0;
    }
    .panel-title { flex: 1; }
    .panel-scroll {
      font-size: 11px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--sm-primary);
      background: var(--sm-current-bg);
      padding: 2px 8px;
      border-radius: 999px;
    }
    .panel-count {
      font-size: 11px;
      font-weight: 500;
      color: var(--sm-muted);
      background: var(--sm-hover);
      padding: 2px 8px;
      border-radius: 999px;
    }
    .panel-close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: none;
      background: none;
      color: var(--sm-muted);
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.1s, color 0.1s;
    }
    .panel-close:hover { background: var(--sm-hover); color: var(--sm-text); }
    .panel-close:focus-visible { outline: 2px solid var(--sm-primary); }

    .panel-body {
      overflow-y: auto;
      padding: 6px 0;
      flex: 1;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--sm-border) transparent;
    }
    .panel-body::-webkit-scrollbar { width: 10px; }
    .panel-body::-webkit-scrollbar-thumb {
      background: var(--sm-border);
      border-radius: 5px;
      border: 3px solid transparent;
      background-clip: content-box;
    }

    /* ---- ローディングスケルトン / メッセージ ---- */
    .panel-message {
      padding: 14px 16px;
      margin: 0;
      color: var(--sm-muted);
      font-size: 13px;
    }
    .skeleton-row {
      height: 12px;
      border-radius: 6px;
      margin: 12px 14px;
      background: var(--sm-hover);
      animation: sm-pulse 1.2s ease-in-out infinite;
    }
    .skeleton-row:nth-child(2) { width: 70%; margin-left: 28px; }
    .skeleton-row:nth-child(3) { width: 55%; margin-left: 28px; animation-delay: 0.15s; }
    .skeleton-row:nth-child(4) { width: 80%; animation-delay: 0.3s; }
    @keyframes sm-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    @media (prefers-reduced-motion: reduce) {
      .skeleton-row { animation: none; }
    }

    /* ---- ツリー ---- */
    .tree-root,
    .tree-children {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    /* 子階層のガイド線（インデントに合わせて左に薄い線を引く） */
    .tree-children {
      position: relative;
    }

    .tree-node { list-style: none; }

    .tree-node-row {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 6px 10px;
      border-radius: calc(var(--sm-radius) - 6px);
      margin: 1px 8px;
      font-size: 13px;
      line-height: 1.4;
      color: var(--sm-text);
      text-decoration: none;
      cursor: pointer;
      transition: background 0.1s;
      user-select: none;
    }
    .tree-node-row:hover { background: var(--sm-hover); }
    .tree-node-row:focus-visible {
      outline: 2px solid var(--sm-primary);
      outline-offset: -2px;
    }

    /* 現在ページのスタイル */
    .tree-node-row.current {
      background: var(--sm-current-bg);
      color: var(--sm-primary);
      font-weight: 600;
    }
    .tree-node-row.current::before {
      content: '';
      display: block;
      width: 6px;
      height: 6px;
      background: var(--sm-primary);
      border-radius: 50%;
      flex-shrink: 0;
    }

    .expand-btn {
      width: 16px;
      height: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--sm-muted);
      transition: transform 0.15s ease;
    }
    .expand-btn.expanded { transform: rotate(90deg); }

    .node-title {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `;
}
