'use client';

import type { CellContext } from '@tanstack/react-table';
import type { ReactNode } from 'react';

import { formatCellValue, isEmptyCellValue } from './dataGridFormat';
import { getColumnMeta } from './dataGridLayout';

/**
 * `cell`을 직접 주지 않은 컬럼의 기본 렌더러 — `meta.type`에 맞춰 포맷하고,
 * 말줄임돼도 전체 값을 볼 수 있게 `title`을 단다.
 */
export function createDefaultCell<TData>(emptyCellPlaceholder: ReactNode) {
  return function DefaultCell({
    getValue,
    column,
  }: CellContext<TData, unknown>) {
    const value = getValue();
    if (isEmptyCellValue(value)) {
      return (
        <span className="text-[var(--color-text-tertiary)]">
          {emptyCellPlaceholder}
        </span>
      );
    }
    const text = formatCellValue(value, getColumnMeta(column));
    return <span title={text}>{text}</span>;
  };
}
