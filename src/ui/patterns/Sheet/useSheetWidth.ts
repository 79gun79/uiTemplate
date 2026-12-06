'use client';

import { useCallback, useRef, useState } from 'react';

/** 화면 너비 대비 최대 비율 — CSS 쪽 `max-w-[90vw]`와 같은 값이어야 드래그 한계와 보이는 한계가 맞는다. */
export const SHEET_MAX_VIEWPORT_RATIO = 0.9;

export type SheetWidthOptions = {
  defaultWidth: number;
  minWidth: number;
  /** px 상한. 생략하면 화면 너비의 90%까지. */
  maxWidth?: number;
  /** 주면 마지막 너비를 localStorage에 기억한다. */
  storageKey?: string;
};

/** 지금 화면에서 허용하는 최대 너비(px). */
export function sheetMaxWidth(maxWidth?: number): number {
  const viewport =
    typeof window === 'undefined'
      ? Number.POSITIVE_INFINITY
      : window.innerWidth * SHEET_MAX_VIEWPORT_RATIO;
  return Math.min(maxWidth ?? Number.POSITIVE_INFINITY, viewport);
}

export function clampSheetWidth(width: number, min: number, max: number) {
  return Math.round(Math.min(Math.max(width, min), Math.max(min, max)));
}

// 저장소가 막힌 환경(시크릿 창·차단된 사이트 데이터)에서도 Sheet는 기본 너비로 열려야 한다
function readStoredWidth(key?: string): number | null {
  if (!key || typeof window === 'undefined') return null;
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeStoredWidth(key: string | undefined, width: number | null) {
  if (!key) return;
  try {
    if (width === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, String(width));
  } catch {
    // 기억만 못 할 뿐 조절은 계속 된다
  }
}

/**
 * 좌우 Sheet의 너비 상태. 드래그 중에는 화면만 바꾸고(`resize`), 손을 뗄 때·키보드로 바꿀 때만
 * 저장한다(`commit`) — 드래그 한 번에 localStorage를 수백 번 쓰지 않게.
 */
export function useSheetWidth({
  defaultWidth,
  minWidth,
  maxWidth,
  storageKey,
}: SheetWidthOptions) {
  const [width, setWidth] = useState(() =>
    clampSheetWidth(
      readStoredWidth(storageKey) ?? defaultWidth,
      minWidth,
      sheetMaxWidth(maxWidth),
    ),
  );
  // 드래그가 끝날 때 마지막 값을 저장하려고 최신 너비를 따로 들고 있는다
  const widthRef = useRef(width);

  const resize = useCallback(
    (next: number) => {
      const clamped = clampSheetWidth(next, minWidth, sheetMaxWidth(maxWidth));
      widthRef.current = clamped;
      setWidth(clamped);
      return clamped;
    },
    [minWidth, maxWidth],
  );

  const commit = useCallback(
    (next?: number) => {
      const value = next === undefined ? widthRef.current : resize(next);
      writeStoredWidth(storageKey, value);
    },
    [resize, storageKey],
  );

  /** 기본 너비로 — 저장한 값도 지워 기본값이 바뀌면 그대로 따라가게 한다. */
  const reset = useCallback(() => {
    resize(defaultWidth);
    writeStoredWidth(storageKey, null);
  }, [resize, defaultWidth, storageKey]);

  return { width, resize, commit, reset };
}
