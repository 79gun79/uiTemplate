'use client';

import { flexRender, type Table } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';

import { Button } from '../../components/Button/Button';
import { TableHead, TableHeader, TableRow } from '../Table/Table';

/** 헤더 행 — 정렬할 수 있는 컬럼은 버튼 + 방향 아이콘, 그 외는 제목만. */
export function DataTableHeader<TData>({ table }: { table: Table<TData> }) {
  return (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const canSort = header.column.getCanSort();
            const sortDirection = header.column.getIsSorted();

            return (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                aria-sort={
                  sortDirection === 'asc'
                    ? 'ascending'
                    : sortDirection === 'desc'
                      ? 'descending'
                      : undefined
                }
              >
                {header.isPlaceholder ? null : canSort ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-auto gap-1 px-2 py-1"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                    {sortDirection === 'asc' ? (
                      <ArrowUp className="size-3.5" />
                    ) : sortDirection === 'desc' ? (
                      <ArrowDown className="size-3.5" />
                    ) : (
                      <ChevronsUpDown className="size-3.5 text-[var(--color-text-tertiary)]" />
                    )}
                  </Button>
                ) : (
                  flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )
                )}
              </TableHead>
            );
          })}
        </TableRow>
      ))}
    </TableHeader>
  );
}
