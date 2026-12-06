'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import { useState } from 'react';

import { cn } from '../../utils/cn';

const KEYBOARD_STEP = 16;

export type SheetResizeHandleProps = {
  /** Sheet가 붙은 쪽 — 손잡이는 그 반대(안쪽) 가장자리에 놓인다. */
  side: 'left' | 'right';
  width: number;
  minWidth: number;
  maxWidth: number;
  onResize: (width: number) => void;
  /** 손을 뗐을 때·키보드로 바꿨을 때(저장 시점) */
  onCommit: (width?: number) => void;
  onReset: () => void;
  onDragStart?: () => void;
  onDraggingChange?: (dragging: boolean) => void;
};

/**
 * Sheet 안쪽 가장자리의 너비 조절 손잡이. 드래그로 조절하고, 더블클릭하면 기본 너비로,
 * 포커스 후 ←/→로 16px씩 조절한다(DataGrid 열 손잡이와 같은 방식).
 * Sheet 본문이 세로로 스크롤돼도 손잡이가 같이 올라가지 않도록 `--sheet-scroll`만큼 내려 둔다.
 */
export function SheetResizeHandle({
  side,
  width,
  minWidth,
  maxWidth,
  onResize,
  onCommit,
  onReset,
  onDragStart,
  onDraggingChange,
}: SheetResizeHandleProps) {
  const [dragging, setDragging] = useState(false);

  const setDrag = (next: boolean) => {
    setDragging(next);
    onDraggingChange?.(next);
  };

  // 오른쪽 Sheet는 화면 오른쪽 끝에서 포인터까지가 너비, 왼쪽 Sheet는 왼쪽 끝에서 포인터까지
  const widthAt = (clientX: number) =>
    side === 'right' ? window.innerWidth - clientX : clientX;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault(); // 끄는 동안 본문 글자가 선택되지 않게
    event.currentTarget.setPointerCapture(event.pointerId);
    onDragStart?.();
    setDrag(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onResize(widthAt(event.clientX));
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDrag(false);
    onCommit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // 손잡이가 안쪽으로 갈수록(오른쪽 Sheet면 ←) 넓어진다
    const widen = side === 'right' ? 'ArrowLeft' : 'ArrowRight';
    const narrow = side === 'right' ? 'ArrowRight' : 'ArrowLeft';
    const delta =
      event.key === widen
        ? KEYBOARD_STEP
        : event.key === narrow
          ? -KEYBOARD_STEP
          : 0;
    if (delta === 0) return;
    event.preventDefault();
    onDragStart?.();
    onCommit(width + delta);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="패널 너비 조절"
      aria-valuenow={width}
      aria-valuemin={minWidth}
      aria-valuemax={Math.round(maxWidth)}
      tabIndex={0}
      data-dragging={dragging || undefined}
      className={cn(
        // 좁은 화면에서는 Sheet가 꽉 찬 너비라 조절하지 않는다
        'absolute z-10 hidden h-full w-2 cursor-col-resize touch-none md:block',
        side === 'right' ? 'left-0' : 'right-0',
        'focus-visible:outline-none',
        // 가운데 2px 선 — 평소엔 안 보이고 hover·포커스·드래그 중에만 보인다
        "after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-transparent after:transition-colors after:content-['']",
        'hover:after:bg-[var(--color-border-accent)] focus-visible:after:bg-[var(--color-border-accent)] data-[dragging]:after:bg-[var(--color-border-accent)]',
      )}
      style={{ top: 'var(--sheet-scroll, 0px)' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={onReset}
      onKeyDown={handleKeyDown}
    />
  );
}
