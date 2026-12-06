import type { Column, ColumnPinningState } from '@tanstack/react-table';
import type { CSSProperties, MouseEvent } from 'react';

import { SELECTION_COLUMN_ID } from '../_shared/table/createSelectionColumn';
import type { DataGridColumnDef, DataGridColumnMeta } from './DataGrid.types';

export function getColumnMeta<TData>(
  column: Column<TData, unknown>,
): DataGridColumnMeta | undefined {
  return column.columnDef.meta as DataGridColumnMeta | undefined;
}

/** 설정 패널·접근성 이름에 쓰는 컬럼 이름 — `meta.label` → 문자열 `header` → id. */
export function getColumnLabel<TData>(column: Column<TData, unknown>): string {
  const { header } = column.columnDef;
  return (
    getColumnMeta(column)?.label ??
    (typeof header === 'string' && header !== '' ? header : column.id)
  );
}

/**
 * TanStack이 컬럼 id를 정하는 규칙과 같게 맞춘다 — `id`가 있으면 그것,
 * 없으면 `accessorKey`의 `.`을 `_`로 바꾼 값. 둘 다 없으면 고정할 수 없다.
 */
export function getColumnId<TData, TValue>(
  column: DataGridColumnDef<TData, TValue>,
): string | undefined {
  if (column.id) return column.id;
  if ('accessorKey' in column && column.accessorKey !== undefined) {
    return String(column.accessorKey).replace(/\./g, '_');
  }
  return undefined;
}

/**
 * `meta.defaultHidden` 컬럼의 id. `enableHiding: false`인 컬럼은 숨기면 다시 켤 수
 * 없으므로 빼고, id를 정할 수 없는 컬럼도 뺀다.
 */
export function getDefaultHiddenColumnIds<TData, TValue>(
  columns: DataGridColumnDef<TData, TValue>[],
): string[] {
  return columns
    .filter(
      (column) => column.meta?.defaultHidden && column.enableHiding !== false,
    )
    .map(getColumnId)
    .filter((id): id is string => id !== undefined);
}

/**
 * 컬럼 `meta.pin`을 TanStack의 `columnPinning` 상태로 옮긴다. 선택 체크박스
 * 컬럼은 항상 맨 왼쪽에 고정한다. 같은 쪽 고정 컬럼끼리는 `columnOrder`
 * (사용자가 바꾼 순서) 순으로 놓는다 — TanStack은 고정 컬럼의 순서를
 * `columnPinning` 배열 순서로 정하기 때문이다.
 */
export function buildColumnPinning<TData, TValue>(
  columns: DataGridColumnDef<TData, TValue>[],
  hasSelectionColumn: boolean,
  columnOrder: string[],
): ColumnPinningState {
  const rank = (id: string) => {
    const index = columnOrder.indexOf(id);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  const idsPinnedTo = (side: 'left' | 'right') =>
    columns
      .filter((column) => column.meta?.pin === side)
      .map(getColumnId)
      .filter((id): id is string => id !== undefined)
      .sort((a, b) => rank(a) - rank(b));

  return {
    left: [
      ...(hasSelectionColumn ? [SELECTION_COLUMN_ID] : []),
      ...idsPinnedTo('left'),
    ],
    right: idsPinnedTo('right'),
  };
}

/** 고정 컬럼의 sticky 오프셋. 고정이 아니면 너비만 준다. */
/** 남는 폭을 받을 수 있는 컬럼 — 폭 고정(enableResizing:false) · 고정(pin) · meta.grow:false 는 제외 */
export function canColumnGrow<TData>(column: Column<TData, unknown>): boolean {
  return (
    column.columnDef.enableResizing !== false &&
    column.getIsPinned() === false &&
    getColumnMeta(column)?.grow !== false
  );
}

/**
 * 그리드가 컬럼 너비 합보다 넓을 때 남는 폭을 늘어날 수 있는 컬럼에만 크기 비율대로 나눈다.
 * 반환값은 컬럼 id → 더할 폭(px, 정수). 남는 폭이 없거나 늘어날 컬럼이 없으면 빈 객체
 * (그때는 표의 min-w-full 이 예전처럼 모든 컬럼을 늘린다). 반올림 나머지는 마지막 컬럼에 준다.
 */
export function getGrowWidths(
  columns: ReadonlyArray<{ id: string; size: number; canGrow: boolean }>,
  containerWidth: number,
): Record<string, number> {
  const total = columns.reduce((sum, column) => sum + column.size, 0);
  const extra = Math.floor(containerWidth - total);
  const growable = columns.filter((column) => column.canGrow);
  const growableTotal = growable.reduce((sum, column) => sum + column.size, 0);
  if (extra <= 0 || growable.length === 0 || growableTotal <= 0) return {};

  const result: Record<string, number> = {};
  let given = 0;
  growable.forEach((column, index) => {
    const share =
      index === growable.length - 1
        ? extra - given
        : Math.floor((extra * column.size) / growableTotal);
    result[column.id] = share;
    given += share;
  });
  return result;
}

export function getColumnStyle<TData>(
  column: Column<TData, unknown>,
  /** getGrowWidths 로 나눠 받은 추가 폭(px) */
  growWidth = 0,
): CSSProperties {
  const pinned = column.getIsPinned();
  const width = column.getSize() + growWidth;

  if (pinned === 'left') {
    return { width, position: 'sticky', left: column.getStart('left') };
  }
  if (pinned === 'right') {
    return { width, position: 'sticky', right: column.getAfter('right') };
  }
  return { width };
}

/**
 * 고정 영역과 스크롤 영역의 경계에 진한 세로선을 긋는다 — 가로 스크롤 중에
 * 어디까지가 고정 컬럼인지 보이게 하려는 것.
 */
export function getPinnedEdgeClassName<TData>(
  column: Column<TData, unknown>,
): string | undefined {
  const pinned = column.getIsPinned();
  if (pinned === 'left' && column.getIsLastColumn('left')) {
    return 'border-r-[var(--color-border-strong)]';
  }
  if (pinned === 'right' && column.getIsFirstColumn('right')) {
    return 'border-l border-l-[var(--color-border-strong)]';
  }
  return undefined;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, [role="checkbox"], [role="button"], [role="link"]';

/** 행 클릭이 셀 안의 링크·버튼·체크박스에서 시작됐는지. 그렇다면 행 클릭으로 보지 않는다. */
export function isInteractiveTarget(event: MouseEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement;
  const interactive = target.closest(INTERACTIVE_SELECTOR);
  return interactive !== null && event.currentTarget.contains(interactive);
}
