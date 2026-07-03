import type { TreeNode } from '@site-map/core';
import { TreeView } from './TreeView.js';
import { useEscapeClose } from '../hooks/useEscapeClose.js';

interface Props {
  isOpen: boolean;
  tree: TreeNode | null;
  currentPath: string;
  baseUrl: string;
  /** データ取得状態（loading 中はスケルトン、error 時はメッセージを表示） */
  status: 'idle' | 'loading' | 'success' | 'error';
  /** 初期表示で全階層を展開するか */
  defaultExpanded: boolean;
  /** ページのスクロール進捗（0〜1）。null ならヘッダーに表示しない */
  scrollProgress: number | null;
  onClose: () => void;
}

/**
 * ツリーを表示するフローティングパネル。
 * isOpen が false のときは DOM に存在しない（アニメーションは CSS @keyframes で処理）。
 * ヘッダーにはスクロール位置・ページ数バッジとクローズボタンを表示する。
 */
export function PanelContainer({
  isOpen,
  tree,
  currentPath,
  baseUrl,
  status,
  defaultExpanded,
  scrollProgress,
  onClose,
}: Props) {
  useEscapeClose(isOpen, onClose);

  if (!isOpen) return null;

  const pageCount = tree ? countNodes(tree) : 0;

  return (
    <div
      id="site-map-panel"
      className="panel"
      role="dialog"
      aria-label="サイトマップ"
      aria-modal="false"
    >
      <div className="panel-header">
        <span className="panel-title">サイトマップ</span>
        {scrollProgress !== null && (
          <span className="panel-scroll" title="ページのスクロール位置">
            {Math.round(scrollProgress * 100)}%
          </span>
        )}
        {tree && pageCount > 0 && (
          <span className="panel-count">{pageCount} pages</span>
        )}
        <button className="panel-close" onClick={onClose} aria-label="閉じる">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div className="panel-body">
        {renderBody(tree, currentPath, baseUrl, status, defaultExpanded)}
      </div>
    </div>
  );
}

/** 取得状態に応じてスケルトン / エラー / 空 / ツリーを出し分ける */
function renderBody(
  tree: TreeNode | null,
  currentPath: string,
  baseUrl: string,
  status: Props['status'],
  defaultExpanded: boolean,
) {
  if (tree && tree.children.length > 0) {
    return (
      <TreeView
        tree={tree}
        currentPath={currentPath}
        baseUrl={baseUrl}
        defaultExpanded={defaultExpanded}
      />
    );
  }
  if (status === 'loading' || status === 'idle') {
    return (
      <div aria-label="読み込み中" role="status">
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
        <div className="skeleton-row" />
      </div>
    );
  }
  if (status === 'error') {
    return <p className="panel-message">サイトマップを取得できませんでした</p>;
  }
  return <p className="panel-message">ページが見つかりませんでした</p>;
}

/** ルートを除いた総ノード数を数える */
function countNodes(node: TreeNode): number {
  let count = 0;
  for (const child of node.children) {
    count += 1 + countNodes(child);
  }
  return count;
}
