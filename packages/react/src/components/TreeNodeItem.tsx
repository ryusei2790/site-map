import { useState, useCallback } from 'react';
import type { TreeNode } from '@site-map/core';

interface Props {
  node: TreeNode;
  currentPath: string;
  baseUrl: string;
  depth?: number;
  /** 初期表示で全階層を展開するか */
  defaultExpanded?: boolean;
}

/**
 * ツリーの1ノード。子があれば折り畳み可能。
 * 現在ページは背景ハイライト + 左ボーダーで強調する。
 * defaultExpanded が有効なら全ノードを、
 * そうでなければ現在ページの祖先ノードのみ初期状態で展開する。
 */
export function TreeNodeItem({
  node,
  currentPath,
  baseUrl,
  depth = 0,
  defaultExpanded = false,
}: Props) {
  const isCurrent = matchesPath(node.url, currentPath);
  const hasChildren = node.children.length > 0;

  // 全展開設定・現在ページ・現在ページの祖先のいずれかなら展開済みにする
  const [isExpanded, setIsExpanded] = useState(() =>
    defaultExpanded || isCurrent || hasDescendantMatchingPath(node, currentPath)
  );

  const handleToggle = useCallback((e: React.MouseEvent) => {
    if (hasChildren) {
      e.preventDefault();
      setIsExpanded(prev => !prev);
    }
  }, [hasChildren]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
        if (hasChildren && !isExpanded) {
          e.preventDefault();
          setIsExpanded(true);
        }
        break;
      case 'ArrowLeft':
        if (isExpanded) {
          e.preventDefault();
          setIsExpanded(false);
        }
        break;
    }
  }, [hasChildren, isExpanded]);

  return (
    <li
      className="tree-node"
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
    >
      <a
        className={`tree-node-row${isCurrent ? ' current' : ''}`}
        href={node.url}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        aria-current={isCurrent ? 'page' : undefined}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
      >
        {hasChildren && (
          <span
            className={`expand-btn${isExpanded ? ' expanded' : ''}`}
            aria-hidden="true"
          >
            {/* テキスト文字（▶）はフォント依存でズレるため SVG シェブロンを使う */}
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </span>
        )}
        <span className="node-title">
          {node.title ?? node.pathSegment}
        </span>
      </a>

      {hasChildren && isExpanded && (
        <ul className="tree-children" role="group">
          {node.children.map(child => (
            <TreeNodeItem
              key={child.id}
              node={child}
              currentPath={currentPath}
              baseUrl={baseUrl}
              depth={depth + 1}
              defaultExpanded={defaultExpanded}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/** URL のパス名が currentPath と一致するか判定 */
function matchesPath(url: string, currentPath: string): boolean {
  try {
    const pathname = new URL(url).pathname.replace(/\/$/, '') || '/';
    const current  = currentPath.replace(/\/$/, '') || '/';
    return pathname === current;
  } catch {
    return false;
  }
}

/** 子孫に currentPath に一致するノードがあるか再帰検索 */
function hasDescendantMatchingPath(node: TreeNode, currentPath: string): boolean {
  for (const child of node.children) {
    if (matchesPath(child.url, currentPath)) return true;
    if (hasDescendantMatchingPath(child, currentPath)) return true;
  }
  return false;
}
