import { useState, useEffect } from 'react';

/**
 * ページ全体のスクロール進捗（0〜1）を返すフック。
 * scroll / resize イベントを requestAnimationFrame でスロットリングし、
 * 高頻度の再レンダリングを防ぐ。スクロール不要なページでは常に 0。
 */
export function useScrollProgress(enabled: boolean): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      // rAF 未予約のときだけ予約する（1フレーム1回に間引く）
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [enabled]);

  return progress;
}
