'use client';

import {
  createContext,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useRef,
  useState,
} from 'react';

/** 넓은 화면에서만 움직인다 — 모바일(<768px)의 panel 은 화면 전체라 옮길 이유가 없다 */
const DRAG_MEDIA = '(min-width: 768px)';

/** 이 요소 위에서 누르면 드래그를 시작하지 않는다(헤더 안 버튼·입력 등) */
const NO_DRAG_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [data-dialog-no-drag]';

export type DialogDragHandleProps = {
  onPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove?: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp?: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel?: (event: ReactPointerEvent<HTMLElement>) => void;
};

/** `DialogContent` 가 만들고 `DialogHeader`(손잡이)가 읽는다 */
export const DialogDragContext = createContext<{
  enabled: boolean;
  handleProps: DialogDragHandleProps;
}>({ enabled: false, handleProps: {} });

type DragState = {
  pointerX: number;
  pointerY: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  startX: number;
  startY: number;
};

const clamp = (value: number, min: number, max: number) =>
  min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));

/**
 * 다이얼로그를 헤더로 끌어 옮기는 상태. 위치는 가운데 기준 이동량(px)이고,
 * 다이얼로그 전체가 화면 안에 남도록 이동 범위를 끌기 시작할 때 계산해 묶는다
 * (헤더가 화면 밖으로 나가면 다시 잡을 수 없으므로).
 */
export function useDialogDrag(enabled: boolean) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<DragState | null>(null);

  const reset = useCallback(() => setOffset({ x: 0, y: 0 }), []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      if ((event.target as Element).closest(NO_DRAG_SELECTOR)) return;
      if (
        typeof window.matchMedia === 'function' &&
        !window.matchMedia(DRAG_MEDIA).matches
      ) {
        return;
      }
      const dialog = event.currentTarget.closest('[role="dialog"]');
      if (!dialog) return;

      const rect = dialog.getBoundingClientRect();
      drag.current = {
        pointerX: event.clientX,
        pointerY: event.clientY,
        startX: offset.x,
        startY: offset.y,
        minX: offset.x - rect.left,
        maxX: offset.x + (window.innerWidth - rect.right),
        minY: offset.y - rect.top,
        maxY: offset.y + (window.innerHeight - rect.bottom),
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
      // 끄는 동안 제목 글자가 선택되지 않게
      event.preventDefault();
    },
    [offset],
  );

  const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const state = drag.current;
    if (!state) return;
    setOffset({
      x: clamp(
        state.startX + event.clientX - state.pointerX,
        state.minX,
        state.maxX,
      ),
      y: clamp(
        state.startY + event.clientY - state.pointerY,
        state.minY,
        state.maxY,
      ),
    });
  }, []);

  const onPointerUp = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const handleProps: DialogDragHandleProps = enabled
    ? {
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
      }
    : {};

  return { offset, reset, handleProps };
}
