interface Props {
  isOpen: boolean;
  onClick: () => void;
}

/**
 * 画面左下に固定表示されるフローティングアイコンボタン。
 * 開閉状態に応じてマップアイコンと ✕ アイコンをクロスフェードで切り替える
 * （切り替えは CSS の [aria-expanded] 属性セレクタで行い、JS の状態は持たない）。
 */
export function FloatingIcon({ isOpen, onClick }: Props) {
  return (
    <button
      className="floating-icon"
      onClick={onClick}
      aria-label={isOpen ? 'サイトマップを閉じる' : 'サイトマップを開く'}
      aria-expanded={isOpen}
      aria-controls="site-map-panel"
    >
      <span className="icon-stack" aria-hidden="true">
        {/* サイトマップを表す格子状アイコン */}
        <svg
          className="icon-map"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <path d="M14 17h7M17.5 14v7" />
        </svg>
        {/* クローズアイコン */}
        <svg
          className="icon-close"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </span>
    </button>
  );
}
