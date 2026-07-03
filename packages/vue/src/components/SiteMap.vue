<script setup lang="ts">
/**
 * site-map のメインコンポーネント（Vue 3 版）。
 * <teleport to="body"> でフローティング UI を body 直下に描画する。
 * SSR 環境では isClient が false のまま何も描画しない。
 *
 * デザインは React 版と同じ CSS カスタムプロパティ（デザイントークン）体系：
 *   明示 theme props > ホストの --site-map-* 変数 > 自動検出（inherit）> 内蔵デフォルト
 * hover / ボーダー等の派生色は color-mix() で基本トークンから導出するため、
 * どんな配色のサイトに置いてもライト / ダークを問わず馴染む。
 */
import { ref, computed, onMounted } from 'vue';
import { detectHostTheme, type SiteMapConfig, type DetectedTheme } from '@site-map/core';
import { useSiteTree } from '../composables/useSiteTree.js';
import { useCurrentPath } from '../composables/useCurrentPath.js';
import { useEscapeClose } from '../composables/useEscapeClose.js';
import TreeNodeItem from './TreeNodeItem.vue';

const props = defineProps<{
  config: SiteMapConfig;
}>();

// SSR ガード：onMounted はブラウザでのみ実行される
const isClient = ref(false);
const detected = ref<DetectedTheme>({});
onMounted(() => {
  isClient.value = true;
  // ホストのスタイル適用後に検出する（inherit: false なら検出しない）
  if (props.config.theme?.inherit !== false) {
    detected.value = detectHostTheme();
  }
});

const isOpen = ref(false);
const toggle = () => { isOpen.value = !isOpen.value; };
const close = () => { isOpen.value = false; };

const { tree, loading } = useSiteTree(props.config);
const { path: currentPath } = useCurrentPath();
useEscapeClose(isOpen, close);

/** ルートを除いた総ノード数（ヘッダーのページ数バッジ用） */
const pageCount = computed(() => {
  const count = (node: { children: { children: unknown[] }[] }): number =>
    node.children.reduce((sum, child) => sum + 1 + count(child as never), 0);
  return tree.value ? count(tree.value) : 0;
});

/**
 * デザイントークンをルート要素のインライン CSS 変数として構築する。
 * 優先順位：明示 props > ホスト --site-map-* 変数 > 検出値 > 内蔵デフォルト
 * （内蔵デフォルト --_sm-default-* は <style> 側で prefers-color-scheme に応じて切り替わる）
 */
const cssVars = computed<Record<string, string>>(() => {
  const t = props.config.theme ?? {};
  const d = detected.value;
  const token = (
    explicit: string | undefined,
    hostVar: string,
    detectedValue: string | undefined,
    defaultValue: string,
  ) => explicit ?? `var(${hostVar}, ${detectedValue ?? defaultValue})`;

  return {
    '--sm-primary': token(t.primaryColor, '--site-map-primary', d.primaryColor, 'var(--_sm-default-primary)'),
    '--sm-bg': token(t.backgroundColor, '--site-map-bg', d.backgroundColor, 'var(--_sm-default-bg)'),
    '--sm-text': token(t.textColor, '--site-map-text', d.textColor, 'var(--_sm-default-text)'),
    '--sm-font': token(
      t.fontFamily, '--site-map-font', d.fontFamily,
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    ),
    '--sm-radius': t.borderRadius ?? 'var(--site-map-radius, 14px)',
  };
});
</script>

<template>
  <teleport v-if="isClient" to="body">
    <div class="sm-root" :style="cssVars">
      <!-- フローティングアイコンボタン -->
      <button
        class="sm-icon"
        :aria-expanded="isOpen"
        aria-controls="sm-panel"
        :aria-label="isOpen ? 'サイトマップを閉じる' : 'サイトマップを開く'"
        @click="toggle"
      >
        <span class="sm-icon-stack" aria-hidden="true">
          <svg class="sm-icon-map" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5"/>
            <rect x="14" y="3" width="7" height="7" rx="1.5"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5"/>
            <path d="M14 17h7M17.5 14v7"/>
          </svg>
          <svg class="sm-icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M6 6l12 12M18 6L6 18"/>
          </svg>
        </span>
      </button>

      <!-- パネル -->
      <transition name="sm-slide">
        <div
          v-if="isOpen"
          id="sm-panel"
          class="sm-panel"
          role="dialog"
          aria-modal="false"
          aria-label="サイトマップ"
        >
          <div class="sm-header">
            <span class="sm-title">サイトマップ</span>
            <span v-if="tree && pageCount > 0" class="sm-count">{{ pageCount }} pages</span>
            <button class="sm-close" @click="close" aria-label="閉じる">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18"/>
              </svg>
            </button>
          </div>

          <div class="sm-body">
            <div v-if="loading" role="status" aria-label="読み込み中">
              <div class="sm-skeleton" />
              <div class="sm-skeleton" />
              <div class="sm-skeleton" />
              <div class="sm-skeleton" />
            </div>
            <ul v-else-if="tree" class="sm-tree" role="tree">
              <TreeNodeItem
                :node="tree"
                :current-path="currentPath"
                :depth="0"
              />
            </ul>
            <p v-else class="sm-empty">ページが見つかりませんでした</p>
          </div>
        </div>
      </transition>
    </div>
  </teleport>
</template>

<style scoped>
/* ---- 内蔵デフォルトトークン（ライト / ダーク） ---- */
.sm-root {
  --_sm-default-primary: #4f46e5;
  --_sm-default-bg: #ffffff;
  --_sm-default-text: #1c1c21;
}
@media (prefers-color-scheme: dark) {
  .sm-root {
    --_sm-default-primary: #818cf8;
    --_sm-default-bg: #17171b;
    --_sm-default-text: #e6e6ea;
  }
}

/* scoped で data-v-xxx 属性が付くため他の要素と衝突しない */
.sm-root {
  all: initial;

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

/* ---- フローティングアイコン ---- */
.sm-icon {
  position: fixed;
  bottom: 22px;
  left: 22px;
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
.sm-icon:hover {
  transform: translateY(-2px) scale(1.05);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.16), 0 12px 32px var(--sm-primary-glow);
}
.sm-icon:active { transform: scale(0.94); }
.sm-icon:focus-visible {
  outline: 3px solid var(--sm-primary-glow);
  outline-offset: 3px;
}

/* 開閉に応じてアイコンをクロスフェード + 回転で切り替える */
.sm-icon-stack {
  position: relative;
  width: 20px;
  height: 20px;
  display: block;
}
.sm-icon-stack svg {
  position: absolute;
  inset: 0;
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.sm-icon-map { opacity: 1; transform: rotate(0deg) scale(1); }
.sm-icon-close { opacity: 0; transform: rotate(-45deg) scale(0.6); }
.sm-icon[aria-expanded="true"] .sm-icon-map { opacity: 0; transform: rotate(45deg) scale(0.6); }
.sm-icon[aria-expanded="true"] .sm-icon-close { opacity: 1; transform: rotate(0deg) scale(1); }

/* ---- パネル ---- */
.sm-panel {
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
}

.sm-header {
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
.sm-title { flex: 1; }
.sm-count {
  font-size: 11px;
  font-weight: 500;
  color: var(--sm-muted);
  background: var(--sm-hover);
  padding: 2px 8px;
  border-radius: 999px;
}

.sm-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: none;
  border: none;
  color: var(--sm-muted);
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.1s, color 0.1s;
}
.sm-close:hover { background: var(--sm-hover); color: var(--sm-text); }
.sm-close:focus-visible { outline: 2px solid var(--sm-primary); }

.sm-body {
  overflow-y: auto;
  padding: 6px 0;
  flex: 1;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--sm-border) transparent;
}
.sm-body::-webkit-scrollbar { width: 10px; }
.sm-body::-webkit-scrollbar-thumb {
  background: var(--sm-border);
  border-radius: 5px;
  border: 3px solid transparent;
  background-clip: content-box;
}

/* ---- ローディングスケルトン / メッセージ ---- */
.sm-empty {
  font-size: 13px;
  color: var(--sm-muted);
  padding: 14px 16px;
  margin: 0;
}
.sm-skeleton {
  height: 12px;
  border-radius: 6px;
  margin: 12px 14px;
  background: var(--sm-hover);
  animation: sm-pulse 1.2s ease-in-out infinite;
}
.sm-skeleton:nth-child(2) { width: 70%; margin-left: 28px; }
.sm-skeleton:nth-child(3) { width: 55%; margin-left: 28px; animation-delay: 0.15s; }
.sm-skeleton:nth-child(4) { width: 80%; animation-delay: 0.3s; }
@keyframes sm-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

/* ---- ツリー（non-scoped と衝突しないよう sm- プレフィックス統一） ---- */
.sm-tree,
:deep(.sm-tree-children) {
  list-style: none;
  margin: 0;
  padding: 0;
}

:deep(.sm-tree-node) { list-style: none; }

:deep(.sm-tree-row) {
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
:deep(.sm-tree-row:hover) { background: var(--sm-hover); }
:deep(.sm-tree-row:focus-visible) {
  outline: 2px solid var(--sm-primary);
  outline-offset: -2px;
}

:deep(.sm-tree-row.current) {
  background: var(--sm-current-bg);
  color: var(--sm-primary);
  font-weight: 600;
}
:deep(.sm-tree-row.current::before) {
  content: '';
  display: block;
  width: 6px;
  height: 6px;
  background: var(--sm-primary);
  border-radius: 50%;
  flex-shrink: 0;
}

:deep(.sm-expand-btn) {
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--sm-muted);
  transition: transform 0.15s ease;
}
:deep(.sm-expand-btn.expanded) { transform: rotate(90deg); }

:deep(.sm-node-title) {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---- パネルのスライドアニメーション ---- */
.sm-slide-enter-active,
.sm-slide-leave-active {
  transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}
.sm-slide-enter-from,
.sm-slide-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .sm-icon,
  .sm-icon-stack svg,
  .sm-slide-enter-active,
  .sm-slide-leave-active,
  :deep(.sm-expand-btn) { transition: none; }
  .sm-skeleton { animation: none; }
}
</style>
