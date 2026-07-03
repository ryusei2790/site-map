interface Props {
  isOpen: boolean;
  onClick: () => void;
  /** ページのスクロール進捗（0〜1）。null なら進捗リングを表示しない */
  scrollProgress: number | null;
}

/** 進捗リングの半径（48px ボタンの内側に収まるサイズ） */
const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * 画面左下に固定表示されるフローティングアイコンボタン。
 * - 開閉状態に応じてマップアイコンと ✕ アイコンをクロスフェードで切り替える
 *   （切り替えは CSS の [aria-expanded] 属性セレクタで行い、JS の状態は持たない）
 * - scrollProgress が渡されている場合、ボタンの縁にページのスクロール進捗リングを描く
 */
export function FloatingIcon({ isOpen, onClick, scrollProgress }: Props) {
  return (
    <button
      className="floating-icon"
      onClick={onClick}
      aria-label={isOpen ? 'サイトマップを閉じる' : 'サイトマップを開く'}
      aria-expanded={isOpen}
      aria-controls="site-map-panel"
    >
      {scrollProgress !== null && (
        <svg className="scroll-ring" viewBox="0 0 48 48" aria-hidden="true">
          {/* トラック（薄い円） */}
          <circle className="scroll-ring-track" cx="24" cy="24" r={RING_RADIUS} />
          {/* 進捗（stroke-dashoffset で 0〜100% を表現） */}
          <circle
            className="scroll-ring-bar"
            cx="24"
            cy="24"
            r={RING_RADIUS}
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={RING_CIRCUMFERENCE * (1 - scrollProgress)}
          />
        </svg>
      )}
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
