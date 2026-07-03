import { useState, useCallback } from 'react';
import type { SiteMapConfig } from '@site-map/core';
import { ShadowHost } from './ShadowHost.js';
import { FloatingIcon } from './FloatingIcon.js';
import { PanelContainer } from './PanelContainer.js';
import { useSiteTree } from '../hooks/useSiteTree.js';
import { useCurrentPath } from '../hooks/useCurrentPath.js';
import { useScrollProgress } from '../hooks/useScrollProgress.js';

/** UI の振る舞いに関するオプション（core の SiteMapConfig とは独立） */
export interface SiteMapUiOptions {
  /**
   * 初期表示でツリーの全階層を展開する
   * @default false（現在ページの祖先のみ自動展開）
   */
  defaultExpanded?: boolean;
  /**
   * ページのスクロール進捗をアイコンのリングとパネルヘッダーに表示する
   * @default true
   */
  showScrollProgress?: boolean;
  /**
   * モバイル幅では表示しない。true で 768px 以下を非表示、
   * 数値を渡すとそのピクセル幅がブレークポイントになる
   * @default false
   */
  hideOnMobile?: boolean | number;
}

/** <SiteMap /> コンポーネントが受け取る props（SiteMapConfig + UI オプション） */
export type SiteMapProps = SiteMapConfig & SiteMapUiOptions;

/**
 * @site-map/react の公開コンポーネント。
 * ホストサイトの任意の場所に1行追加するだけで
 * 左下フローティング階層マップが有効になる。
 *
 * @example
 * // React アプリのルートコンポーネントに追加
 * <SiteMap baseUrl="https://example.com" />
 */
export function SiteMap(props: SiteMapProps) {
  const {
    defaultExpanded = false,
    showScrollProgress = true,
    hideOnMobile = false,
    ...config
  } = props;

  const [isOpen, setIsOpen] = useState(false);
  const { tree, status } = useSiteTree(config);
  const currentPath = useCurrentPath();
  const scrollProgress = useScrollProgress(showScrollProgress);

  const handleToggle = useCallback(() => setIsOpen(prev => !prev), []);
  const handleClose  = useCallback(() => setIsOpen(false), []);

  // SSR ガード: window が存在しない環境（Next.js SSR 等）では何も描画しない
  if (typeof window === 'undefined') return null;

  return (
    <ShadowHost theme={config.theme} hideOnMobile={hideOnMobile}>
      <FloatingIcon
        isOpen={isOpen}
        onClick={handleToggle}
        scrollProgress={showScrollProgress ? scrollProgress : null}
      />
      <PanelContainer
        isOpen={isOpen}
        tree={tree}
        currentPath={currentPath}
        baseUrl={config.baseUrl}
        status={status}
        defaultExpanded={defaultExpanded}
        scrollProgress={showScrollProgress ? scrollProgress : null}
        onClose={handleClose}
      />
    </ShadowHost>
  );
}
