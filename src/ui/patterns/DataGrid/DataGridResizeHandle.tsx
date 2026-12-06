'use client';

import type { Header, Table } from '@tanstack/react-table';
import type { KeyboardEvent } from 'react';

import { cn } from '../../utils/cn';

const KEYBOARD_STEP = 10;

type DataGridResizeHandleProps<TData> = {
  header: Header<TData, unknown>;
  table: Table<TData>;
  label: string;
};

/**
 * 헤더 셀 오른쪽 끝의 너비 조절 핸들. 드래그로 조절하고, 더블클릭하면 원래
 * `size`로 돌아간다. 마우스 없이도 쓸 수 있게 포커스 후 ←/→로 10px씩 조절한다.
 */
export function DataGridResizeHandle<TData>({
  header,
  table,
  label,
}: DataGridResizeHandleProps<TData>) {
  const { column } = header;
  const resizeHandler = header.getResizeHandler();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta =
      event.key === 'ArrowRight'
        ? KEYBOARD_STEP
        : event.key === 'ArrowLeft'
          ? -KEYBOARD_STEP
          : 0;
    if (delta === 0) return;
    event.preventDefault();

    const { minSize = 20, maxSize = Number.MAX_SAFE_INTEGER } =
      column.columnDef;
    const next = Math.min(Math.max(column.getSize() + delta, minSize), maxSize);
    table.setColumnSizing((sizing) => ({ ...sizing, [column.id]: next }));
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={`${label} 너비 조절`}
      aria-valuenow={column.getSize()}
      tabIndex={0}
      onMouseDown={resizeHandler}
      onTouchStart={resizeHandler}
      onDoubleClick={() => column.resetSize()}
      onKeyDown={handleKeyDown}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        'absolute top-0 right-0 z-10 h-full w-1.5 cursor-col-resize touch-none select-none',
        'hover:bg-[var(--color-border-accent)] focus-visible:bg-[var(--color-border-accent)] focus-visible:outline-none',
        column.getIsResizing() && 'bg-[var(--color-border-accent)]',
      )}
    />
  );
}
