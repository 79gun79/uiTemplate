'use client';

import { flexRender, type Row } from '@tanstack/react-table';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { cn } from '../../utils/cn';
import { isInteractiveTarget } from '../DataGrid/dataGridLayout';
import { TableBody, TableCell, TableRow } from '../Table/Table';

type DataTableBodyProps<TData> = {
  rows: Row<TData>[];
  /** 지금 보이는 컬럼 수 — 스켈레톤 칸 수·빈 상태 colSpan. 숨긴 컬럼은 빠진다. */
  columnCount: number;
  isLoading: boolean;
  skeletonRowCount: number;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  getRowClassName?: (row: Row<TData>) => string | undefined;
};

export function DataTableBody<TData>({
  rows,
  columnCount,
  isLoading,
  skeletonRowCount,
  emptyState,
  onRowClick,
  getRowClassName,
}: DataTableBodyProps<TData>) {
  if (isLoading) {
    return (
      <TableBody>
        {Array.from({ length: skeletonRowCount }, (_, rowIndex) => (
          <TableRow
            key={`skeleton-${rowIndex}`}
            className="hover:bg-transparent"
          >
            {Array.from({ length: columnCount }, (_, colIndex) => (
              <TableCell key={colIndex}>
                <Skeleton className="h-4 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    );
  }

  if (rows.length === 0) {
    return (
      <TableBody>
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount}>
            {emptyState ?? (
              <EmptyState icon={<Inbox />} title="데이터가 없습니다" />
            )}
          </TableCell>
        </TableRow>
      </TableBody>
    );
  }

  return (
    <TableBody>
      {rows.map((row) => (
        <TableRow
          key={row.id}
          data-state={row.getIsSelected() ? 'selected' : undefined}
          // 행 클릭은 DataGrid와 같은 규칙 — 셀 안 링크·버튼·체크박스 클릭은 그 요소 몫이고,
          // 키보드는 행에 포커스한 뒤 Enter.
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
            onRowClick &&
              'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-border-accent)]',
            getRowClassName?.(row),
          )}
        >
          {row.getVisibleCells().map((cell) => (
            <TableCell key={cell.id}>
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </TableBody>
  );
}
