'use client';

import { type Cell, flexRender, type Row } from '@tanstack/react-table';

import { cn } from '../../utils/cn';
import type { DataGridProps } from './DataGrid.types';
import { resolveAlign } from './dataGridFormat';
import { useGrowWidth } from './DataGridGrowContext';
import {
  getColumnMeta,
  getColumnStyle,
  getPinnedEdgeClassName,
  isInteractiveTarget,
} from './dataGridLayout';
import { ALIGN_CLASS } from './dataGridStyles';

export const ROW_CLASS =
  'bg-[var(--color-bg-surface)] transition-colors hover:bg-[var(--color-bg-subtle)] data-[state=selected]:bg-[var(--color-bg-muted)] [&:last-child>td]:border-b-0';

type DataGridRowProps<TData> = {
  row: Row<TData>;
  cellClassName: string;
  onRowClick?: (row: TData) => void;
  getRowClassName?: (row: Row<TData>) => string | undefined;
  renderRow?: DataGridProps<TData>['renderRow'];
  /** 가상화할 때 행 높이를 재도록 virtualizer가 넘겨주는 ref와 index. */
  measureRef?: (element: HTMLTableRowElement | null) => void;
  virtualIndex?: number;
};

export function DataGridRow<TData>({
  row,
  cellClassName,
  onRowClick,
  getRowClassName,
  renderRow,
  measureRef,
  virtualIndex,
}: DataGridRowProps<TData>) {
  const element = (
    <tr
      ref={measureRef}
      data-index={virtualIndex}
      data-state={row.getIsSelected() ? 'selected' : undefined}
      tabIndex={onRowClick ? 0 : undefined}
      onClick={
        onRowClick
          ? (event) => {
              if (!isInteractiveTarget(event)) onRowClick(row.original);
            }
          : undefined
      }
      onKeyDown={
        onRowClick
          ? (event) => {
              if (
                event.key === 'Enter' &&
                event.target === event.currentTarget
              ) {
                onRowClick(row.original);
              }
            }
          : undefined
      }
      className={cn(
        ROW_CLASS,
        onRowClick &&
          'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-border-accent)]',
        getRowClassName?.(row),
      )}
    >
      {row.getVisibleCells().map((cell) => (
        <DataGridCell key={cell.id} cell={cell} cellClassName={cellClassName} />
      ))}
    </tr>
  );
  return renderRow ? renderRow(row, element.props) : element;
}

function DataGridCell<TData>({
  cell,
  cellClassName,
}: {
  cell: Cell<TData, unknown>;
  cellClassName: string;
}) {
  const { column } = cell;
  const meta = getColumnMeta(column);
  const isPinned = column.getIsPinned() !== false;
  const growWidth = useGrowWidth(column.id);

  return (
    <td
      style={getColumnStyle(column, growWidth)}
      className={cn(
        cellClassName,
        'text-[var(--color-text-primary)]',
        ALIGN_CLASS[resolveAlign(meta)],
        meta?.type && meta.type !== 'text' && 'tabular-nums',
        meta?.truncate === false ? 'break-words whitespace-normal' : 'truncate',
        // 고정 셀은 아래로 지나가는 셀을 가려야 하므로 행 배경(hover·선택 포함)을 그대로 이어받는다.
        isPinned && 'z-10 bg-[inherit]',
        getPinnedEdgeClassName(column),
      )}
    >
      {flexRender(column.columnDef.cell, cell.getContext())}
    </td>
  );
}
