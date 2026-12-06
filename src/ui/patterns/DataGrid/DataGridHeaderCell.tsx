'use client';

import { flexRender, type Header, type Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { Button } from '../../components/Button/Button';
import { cn } from '../../utils/cn';
import { resolveAlign } from './dataGridFormat';
import { useGrowWidth } from './DataGridGrowContext';
import {
  getColumnLabel,
  getColumnMeta,
  getColumnStyle,
  getPinnedEdgeClassName,
} from './dataGridLayout';
import { DataGridResizeHandle } from './DataGridResizeHandle';
import { ALIGN_CLASS, JUSTIFY_CLASS } from './dataGridStyles';

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

type DataGridHeaderCellProps<TData> = {
  header: Header<TData, unknown>;
  table: Table<TData>;
  cellClassName: string;
};

/**
 * 헤더 셀. 세로 스크롤해도 위에 붙어 있고(sticky top), 고정 컬럼이면 가로로도
 * 붙어 있어 z-index를 한 단계 더 올린다.
 */
export function DataGridHeaderCell<TData>({
  header,
  table,
  cellClassName,
}: DataGridHeaderCellProps<TData>) {
  const { column } = header;
  const growWidth = useGrowWidth(column.id);
  const align = resolveAlign(getColumnMeta(column));
  const sortDirection = column.getIsSorted();
  const content = header.isPlaceholder
    ? null
    : flexRender(column.columnDef.header, header.getContext());

  return (
    <th
      scope="col"
      colSpan={header.colSpan}
      aria-sort={sortDirection ? ARIA_SORT[sortDirection] : undefined}
      style={getColumnStyle(column, growWidth)}
      className={cn(
        cellClassName,
        'sticky top-0 overflow-hidden bg-[var(--color-bg-muted)] font-semibold text-[var(--color-text-secondary)]',
        column.getIsPinned() ? 'z-30' : 'z-20',
        ALIGN_CLASS[align],
        getPinnedEdgeClassName(column),
      )}
    >
      {column.getCanSort() && !header.isPlaceholder ? (
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-auto w-full gap-1 rounded-none p-0 font-[inherit] text-[length:inherit] text-inherit hover:bg-transparent',
            JUSTIFY_CLASS[align],
          )}
          onClick={column.getToggleSortingHandler()}
        >
          <span className="truncate">{content}</span>
          {sortDirection === 'asc' ? (
            <ArrowUp className="size-3 shrink-0" />
          ) : sortDirection === 'desc' ? (
            <ArrowDown className="size-3 shrink-0" />
          ) : (
            <ChevronsUpDown className="size-3 shrink-0 text-[var(--color-text-tertiary)]" />
          )}
        </Button>
      ) : (
        content
      )}
      {column.getCanResize() && !header.isPlaceholder && (
        <DataGridResizeHandle
          header={header}
          table={table}
          label={getColumnLabel(column)}
        />
      )}
    </th>
  );
}
