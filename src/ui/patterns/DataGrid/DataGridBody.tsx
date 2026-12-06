'use client';

import type { Row } from '@tanstack/react-table';
import type { VirtualItem } from '@tanstack/react-virtual';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import type { DataGridProps } from './DataGrid.types';
import { DataGridRow, ROW_CLASS } from './DataGridRow';

/** 가상화할 때 화면 밖 행들의 높이를 대신 채우는 빈 행. */
function SpacerRow({
  height,
  columnCount,
}: {
  height: number;
  columnCount: number;
}) {
  if (height <= 0) return null;
  return (
    <tr aria-hidden="true">
      <td colSpan={columnCount} style={{ height, padding: 0, border: 0 }} />
    </tr>
  );
}

export type DataGridVirtualWindow = {
  items: VirtualItem[];
  totalSize: number;
  measureElement: (element: HTMLTableRowElement | null) => void;
};

type DataGridBodyProps<TData> = {
  rows: Row<TData>[];
  columnCount: number;
  cellClassName: string;
  isLoading: boolean;
  skeletonRowCount: number;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  getRowClassName?: (row: Row<TData>) => string | undefined;
  renderRow?: DataGridProps<TData>['renderRow'];
  /** 주면 이 창(window)에 든 행만 그린다. */
  virtualWindow?: DataGridVirtualWindow;
};

export function DataGridBody<TData>({
  rows,
  columnCount,
  cellClassName,
  isLoading,
  skeletonRowCount,
  emptyState,
  onRowClick,
  getRowClassName,
  renderRow,
  virtualWindow,
}: DataGridBodyProps<TData>) {
  if (isLoading) {
    return (
      <tbody>
        {Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
          <tr key={`skeleton-${rowIndex}`} className={ROW_CLASS}>
            {Array.from({ length: columnCount }, (_, colIndex) => (
              <td key={colIndex} className={cellClassName}>
                <Skeleton className="h-3.5 w-full" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    );
  }

  if (rows.length === 0) {
    return (
      <tbody>
        <tr className={ROW_CLASS}>
          <td colSpan={columnCount} className="py-6">
            {emptyState ?? (
              <EmptyState icon={<Inbox />} title="데이터가 없습니다" />
            )}
          </td>
        </tr>
      </tbody>
    );
  }

  const rowProps = { cellClassName, onRowClick, getRowClassName, renderRow };

  if (!virtualWindow) {
    return (
      <tbody>
        {rows.map((row) => (
          <DataGridRow key={row.id} row={row} {...rowProps} />
        ))}
      </tbody>
    );
  }

  const { items, totalSize, measureElement } = virtualWindow;
  const paddingTop = items[0]?.start ?? 0;
  const paddingBottom = totalSize - (items.at(-1)?.end ?? 0);

  return (
    <tbody>
      <SpacerRow height={paddingTop} columnCount={columnCount} />
      {items.map((item) => (
        <DataGridRow
          key={rows[item.index].id}
          row={rows[item.index]}
          measureRef={measureElement}
          virtualIndex={item.index}
          {...rowProps}
        />
      ))}
      <SpacerRow height={paddingBottom} columnCount={columnCount} />
    </tbody>
  );
}
