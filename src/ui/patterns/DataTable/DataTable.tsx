'use client';

import {
  type ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowSelectionState,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useMemo, useState } from 'react';

import { Input } from '../../components/Input/Input';
import { cn } from '../../utils/cn';
import {
  createSelectionColumn,
  SELECTION_COLUMN_ID,
} from '../_shared/table/createSelectionColumn';
import { TablePaginationBar } from '../_shared/table/TablePaginationBar';
import { useControllablePageIndex } from '../_shared/table/useControllablePageIndex';
import { useControllableState } from '../_shared/table/useControllableState';
import { useRowSelectionSync } from '../_shared/table/useRowSelectionSync';
import { DataGridColumnSettings } from '../DataGrid/DataGridColumnSettings';
import { resolveColumnOrder } from '../DataGrid/dataGridColumnState';
import { getColumnId } from '../DataGrid/dataGridLayout';
import { useDataGridColumnState } from '../DataGrid/useDataGridColumnState';
import { Table } from '../Table/Table';
import type { DataTableProps } from './DataTable.types';
import { DataTableBody } from './DataTableBody';
import { DataTableHeader } from './DataTableHeader';

export type { DataTableColumnState, DataTableProps } from './DataTable.types';

/**
 * 카드형 화면에 얹는 가벼운 목록 표. 정렬·선택·페이지·검색에 행 클릭, 서버 정렬, 컬럼 설정(숨김·순서)을
 * 켤 수 있다. 너비 조절·열 고정·가상화처럼 엑셀형 기능이 필요하면 DataGrid를 쓴다 — 선택·정렬·페이지·
 * 컬럼 설정 계약이 같아 옮기기 쉽다. 새 옵션은 모두 생략하면 기존 동작 그대로다.
 */
export function DataTable<TData, TValue>({
  columns,
  data,
  getRowId,
  isLoading = false,
  skeletonRowCount = 5,
  emptyState,
  onRowClick,
  getRowClassName,
  sorting: sortingProp,
  onSortingChange,
  manualSorting = false,
  enableSorting = true,
  enableRowSelection = false,
  checkboxSize,
  onSelectionChange,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  enableGlobalFilter = false,
  searchPlaceholder = '검색...',
  enablePagination = true,
  pageSize = 10,
  total,
  pageIndex: pageIndexProp,
  onPageChange,
  showFirstLastPage = false,
  isFetching = false,
  hidePaginationOnSinglePage = false,
  showSelectedCount = true,
  totalSelectedCount,
  density,
  maxHeight,
  enableColumnSettings = false,
  columnState: columnStateProp,
  onColumnStateChange,
  storageKey,
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useControllableState<SortingState>(
    sortingProp,
    onSortingChange,
    [],
  );
  const [globalFilter, setGlobalFilter] = useState('');
  const [rowSelection, setRowSelection, isRowSelectionControlled] =
    useControllableState<RowSelectionState>(
      rowSelectionProp,
      onRowSelectionChange,
      {},
    );
  const { pageIndex, onPaginationChange } = useControllablePageIndex({
    pageIndex: pageIndexProp,
    onPageChange,
    pageSize,
  });
  const isManualPagination = total !== undefined;

  // 컬럼 숨김·순서는 DataGrid와 같은 상태·저장 규칙을 쓴다(너비는 다루지 않는다)
  const columnIds = useMemo(
    () =>
      columns.map(getColumnId).filter((id): id is string => id !== undefined),
    [columns],
  );
  const columnStateControl = useDataGridColumnState({
    columnIds,
    columnState: columnStateProp,
    onColumnStateChange,
    storageKey,
  });
  const columnState = columnStateControl.state;
  // 순서를 바꿨으면 선택 체크박스 컬럼을 항상 맨 앞에 둔다 — TanStack은 순서에 없는 컬럼을 뒤로 보낸다
  const tableColumnOrder =
    enableRowSelection && columnState.columnOrder.length > 0
      ? [SELECTION_COLUMN_ID, ...columnState.columnOrder]
      : columnState.columnOrder;

  const tableColumns = useMemo(
    () =>
      (enableRowSelection
        ? [createSelectionColumn<TData>(checkboxSize), ...columns]
        : columns) as ColumnDef<TData, unknown>[],
    [columns, enableRowSelection, checkboxSize],
  );
  const defaultColumn = useMemo(() => ({ enableSorting }), [enableSorting]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    defaultColumn,
    getRowId,
    state: {
      sorting,
      globalFilter,
      rowSelection,
      columnVisibility: columnState.columnVisibility,
      columnOrder: tableColumnOrder,
      pagination: { pageIndex, pageSize },
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onPaginationChange,
    onColumnVisibilityChange: columnStateControl.onColumnVisibilityChange,
    onColumnOrderChange: (updater) =>
      // 패널은 체크박스 컬럼을 모른다 — 저장할 땐 체크박스 컬럼을 빼고 사용자 컬럼 순서만 남긴다
      columnStateControl.onColumnOrderChange((current) => {
        const next = typeof updater === 'function' ? updater(current) : updater;
        return next.filter((id) => id !== SELECTION_COLUMN_ID);
      }),
    enableRowSelection,
    manualSorting,
    manualPagination: isManualPagination,
    pageCount: isManualPagination ? Math.ceil(total / pageSize) : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // onSelectionChange 통지와 선택 pruning을 위해 훅은 호출하되, 반환된 배열(현재 페이지
  // 교집합)은 더 이상 "N개 선택됨"에 쓰지 않는다 — 아래 resolvedSelectedCount 참고.
  useRowSelectionSync({
    table,
    data,
    rowSelection,
    isControlled: isRowSelectionControlled,
    setRowSelection,
    onSelectionChange,
  });
  // 서버 페이지네이션에서는 다른 페이지의 선택 id가 `rowsById`에 없어서 "현재 페이지
  // 교집합"만 세게 된다 — 전체 선택 id 수를 따로 집계해 "N개 선택됨"에 쓴다.
  // 명시적인 override(`totalSelectedCount`)가 있으면 그걸 쓴다.
  const resolvedSelectedCount =
    enableRowSelection && showSelectedCount
      ? (totalSelectedCount ??
        Object.values(rowSelection).filter(Boolean).length)
      : undefined;

  const rows = table.getRowModel().rows;
  const showPagination =
    enablePagination &&
    !isLoading &&
    rows.length > 0 &&
    !(hidePaginationOnSinglePage && table.getPageCount() <= 1);

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {(enableGlobalFilter || enableColumnSettings) && (
        <div className="flex items-center justify-between gap-2">
          {enableGlobalFilter && (
            <Input
              value={globalFilter}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              placeholder={searchPlaceholder}
              className="max-w-sm"
            />
          )}
          {enableColumnSettings && (
            <div className="ml-auto">
              <DataGridColumnSettings
                table={table}
                columnOrder={resolveColumnOrder(columnState, columnIds)}
                onReset={columnStateControl.reset}
              />
            </div>
          )}
        </div>
      )}

      <Table density={density} maxHeight={maxHeight}>
        <DataTableHeader table={table} />
        <DataTableBody
          rows={rows}
          columnCount={table.getVisibleLeafColumns().length}
          isLoading={isLoading}
          skeletonRowCount={skeletonRowCount}
          emptyState={emptyState}
          onRowClick={onRowClick}
          getRowClassName={getRowClassName}
        />
      </Table>

      {showPagination && (
        <TablePaginationBar
          table={table}
          showFirstLast={showFirstLastPage}
          disabled={isFetching}
          selectedCount={resolvedSelectedCount}
          total={total}
          className="px-2"
        />
      )}
    </div>
  );
}
