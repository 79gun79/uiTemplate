'use client';

import {
  type ColumnDef,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowSelectionState,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useMemo, useRef } from 'react';

import { cn } from '../../utils/cn';
import { createSelectionColumn } from '../_shared/table/createSelectionColumn';
import { TablePaginationBar } from '../_shared/table/TablePaginationBar';
import { useControllablePageIndex } from '../_shared/table/useControllablePageIndex';
import { useControllableState } from '../_shared/table/useControllableState';
import { useRowSelectionSync } from '../_shared/table/useRowSelectionSync';
import type { DataGridProps } from './DataGrid.types';
import { DataGridBody } from './DataGridBody';
import { DataGridColumnSettings } from './DataGridColumnSettings';
import { resolveColumnOrder } from './dataGridColumnState';
import { createDefaultCell } from './dataGridDefaultCell';
import { DataGridFooter } from './DataGridFooter';
import { DataGridGrowContext } from './DataGridGrowContext';
import { DataGridHeaderCell } from './DataGridHeaderCell';
import {
  buildColumnPinning,
  canColumnGrow,
  getColumnId,
  getDefaultHiddenColumnIds,
  getGrowWidths,
} from './dataGridLayout';
import { CELL_DENSITY_CLASS, ROW_HEIGHT_ESTIMATE } from './dataGridStyles';
import { useDataGridColumnState } from './useDataGridColumnState';
import { useElementWidth } from './useElementWidth';

/** 가상화할 때 화면 위아래로 미리 그려 둘 행 수 — 빠른 스크롤에 빈 칸이 보이지 않게. */
const VIRTUAL_OVERSCAN = 10;

/**
 * ERP 목록처럼 한 화면에 많은 행·열을 보여주는 엑셀형 고밀도 표.
 * 격자선, 고정 헤더, 왼쪽/오른쪽 고정 컬럼, 가로 스크롤, 타입별 포맷·정렬을
 * 갖고, 컬럼 너비 조절·숨김·순서 변경(+저장)과 행 가상화를 켤 수 있다.
 * 정렬·선택·페이지 상태는 DataTable과 같은 controlled 계약을 쓴다.
 * 읽기 전용이다(셀 편집 없음).
 */
export function DataGrid<TData, TValue = unknown>({
  columns,
  data,
  getRowId,
  density = 'compact',
  maxHeight,
  emptyCellPlaceholder = '-',
  isLoading = false,
  skeletonRowCount = 10,
  emptyState,
  toolbar,
  onRowClick,
  getRowClassName,
  renderRow,
  sorting: sortingProp,
  onSortingChange,
  manualSorting = false,
  enableSorting = true,
  enableRowSelection = false,
  checkboxSize = 'sm',
  onSelectionChange,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  enablePagination = true,
  showFirstLastPage = false,
  isFetching = false,
  hidePaginationOnSinglePage = false,
  paginationSize = 'md',
  showSelectedCount = true,
  totalSelectedCount,
  pageSize = 20,
  pageSizeOptions,
  persistPageSize = true,
  onPageSizeChange,
  total,
  pageIndex: pageIndexProp,
  onPageChange,
  enableColumnResizing = false,
  enableColumnSettings = false,
  enableDensitySettings = false,
  columnState: columnStateProp,
  onColumnStateChange,
  storageKey,
  enableVirtualization = false,
  className,
}: DataGridProps<TData, TValue>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [sorting, setSorting] = useControllableState<SortingState>(
    sortingProp,
    onSortingChange,
    [],
  );
  const [rowSelection, setRowSelection, isRowSelectionControlled] =
    useControllableState<RowSelectionState>(
      rowSelectionProp,
      onRowSelectionChange,
      {},
    );
  const isManualPagination = total !== undefined;

  const columnIds = useMemo(
    () =>
      columns.map(getColumnId).filter((id): id is string => id !== undefined),
    [columns],
  );
  const defaultHiddenIds = useMemo(
    () => getDefaultHiddenColumnIds(columns),
    [columns],
  );
  const columnStateControl = useDataGridColumnState({
    columnIds,
    defaultHiddenIds,
    columnState: columnStateProp,
    onColumnStateChange,
    storageKey,
  });
  const columnState = columnStateControl.state;
  // 사용자가 고른 밀도(켜져 있을 때만) → 없으면 화면이 정한 density
  const effectiveDensity =
    (enableDensitySettings && columnState.density) || density;
  const columnOrder = resolveColumnOrder(columnState, columnIds);
  // 사용자가 고른 행 수(지금 목록에 있을 때만) → 없으면 화면이 정한 pageSize
  const effectivePageSize =
    persistPageSize &&
    columnState.pageSize !== undefined &&
    pageSizeOptions?.includes(columnState.pageSize)
      ? columnState.pageSize
      : pageSize;
  const { pageIndex, onPaginationChange } = useControllablePageIndex({
    pageIndex: pageIndexProp,
    onPageChange,
    pageSize: effectivePageSize,
  });
  const handlePageSizeChange = (next: number) => {
    if (persistPageSize) columnStateControl.onPageSizeChange(next);
    onPaginationChange({ pageIndex: 0, pageSize: next });
    // 페이지 초기화를 먼저 알려 마지막 행 수 변경이 이전 페이지 상태로 덮이지 않게 한다.
    onPageSizeChange?.(next);
  };

  const tableColumns = useMemo(
    () =>
      (enableRowSelection
        ? [createSelectionColumn<TData>(checkboxSize), ...columns]
        : columns) as ColumnDef<TData, unknown>[],
    [columns, enableRowSelection, checkboxSize],
  );
  const columnPinning = useMemo(
    () => buildColumnPinning(columns, enableRowSelection, columnOrder),
    [columns, enableRowSelection, columnOrder],
  );
  const defaultColumn = useMemo(
    () => ({
      cell: createDefaultCell<TData>(emptyCellPlaceholder),
      enableSorting,
    }),
    [emptyCellPlaceholder, enableSorting],
  );

  const table = useReactTable({
    data,
    columns: tableColumns,
    defaultColumn,
    getRowId,
    state: {
      sorting,
      rowSelection,
      columnPinning,
      columnSizing: columnState.columnSizing,
      columnVisibility: columnState.columnVisibility,
      columnOrder: columnState.columnOrder,
      pagination: enablePagination
        ? { pageIndex, pageSize: effectivePageSize }
        : { pageIndex: 0, pageSize: Math.max(data.length, 1) },
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange,
    onColumnSizingChange: columnStateControl.onColumnSizingChange,
    onColumnVisibilityChange: columnStateControl.onColumnVisibilityChange,
    onColumnOrderChange: columnStateControl.onColumnOrderChange,
    enableRowSelection,
    enableColumnResizing,
    columnResizeMode: 'onChange',
    manualSorting,
    manualPagination: isManualPagination,
    pageCount: isManualPagination
      ? Math.ceil(total / effectivePageSize)
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  // onSelectionChange 통지와 선택 pruning을 위해 훅은 호출하되, 반환된 배열은
  // "N개 선택됨"에 쓰지 않는다 — 아래 resolvedSelectedCount 참고.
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
  // override가 있으면 그걸 쓴다.
  const resolvedSelectedCount =
    enableRowSelection && showSelectedCount
      ? (totalSelectedCount ??
        Object.values(rowSelection).filter(Boolean).length)
      : undefined;

  const rows = table.getRowModel().rows;
  // 스크롤 영역(maxHeight)이 없으면 컨테이너가 행 수만큼 늘어나 가상화가 의미 없다.
  const isVirtualized = enableVirtualization && maxHeight !== undefined;
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT_ESTIMATE[effectiveDensity],
    overscan: VIRTUAL_OVERSCAN,
    enabled: isVirtualized,
    // 실제로 재기 전(첫 렌더·SSR)에도 첫 화면만큼은 그리도록 높이를 미리 알려 준다.
    initialRect: {
      width: 0,
      height: typeof maxHeight === 'number' ? maxHeight : 0,
    },
  });

  // 그리드가 컬럼 너비 합보다 넓으면 남는 폭을 늘어날 수 있는 컬럼에만 나눈다
  // (폭 고정 · 고정(pin) · meta.grow:false 컬럼은 정한 폭 그대로 — getGrowWidths)
  const scrollWidth = useElementWidth(scrollRef);
  const visibleColumns = table.getVisibleLeafColumns();
  const growWidths = getGrowWidths(
    visibleColumns.map((column) => ({
      id: column.id,
      size: column.getSize(),
      canGrow: canColumnGrow(column),
    })),
    scrollWidth,
  );
  const tableWidth =
    table.getTotalSize() +
    Object.values(growWidths).reduce((sum, width) => sum + width, 0);

  const cellClassName = CELL_DENSITY_CLASS[effectiveDensity];
  const hasFooter = table
    .getAllLeafColumns()
    .some((column) => column.columnDef.footer !== undefined);
  const hasRows = !isLoading && rows.length > 0;

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-surface)]',
        className,
      )}
    >
      {(toolbar || enableColumnSettings || enableDensitySettings) && (
        <div className="flex items-center gap-2 border-b border-[var(--color-border-default)] px-3 py-2 text-sm">
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            {toolbar}
          </div>
          {(enableColumnSettings || enableDensitySettings) && (
            <DataGridColumnSettings
              table={table}
              columnOrder={columnOrder}
              onReset={columnStateControl.reset}
              showColumns={enableColumnSettings}
              density={enableDensitySettings ? effectiveDensity : undefined}
              onDensityChange={columnStateControl.onDensityChange}
            />
          )}
        </div>
      )}

      <div
        ref={scrollRef}
        tabIndex={0}
        style={{ maxHeight }}
        className="scrollbar-thin relative overflow-auto focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none focus-visible:ring-inset"
      >
        <DataGridGrowContext.Provider value={growWidths}>
          <table
            style={{ width: tableWidth }}
            className="min-w-full table-fixed border-separate border-spacing-0"
          >
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <DataGridHeaderCell
                      key={header.id}
                      header={header}
                      table={table}
                      cellClassName={cellClassName}
                    />
                  ))}
                </tr>
              ))}
            </thead>

            <DataGridBody
              rows={rows}
              columnCount={table.getVisibleLeafColumns().length}
              cellClassName={cellClassName}
              isLoading={isLoading}
              skeletonRowCount={skeletonRowCount}
              emptyState={emptyState}
              onRowClick={onRowClick}
              getRowClassName={getRowClassName}
              renderRow={renderRow}
              virtualWindow={
                isVirtualized
                  ? {
                      items: virtualizer.getVirtualItems(),
                      totalSize: virtualizer.getTotalSize(),
                      measureElement: virtualizer.measureElement,
                    }
                  : undefined
              }
            />

            {hasFooter && hasRows && (
              <DataGridFooter table={table} cellClassName={cellClassName} />
            )}
          </table>
        </DataGridGrowContext.Provider>
      </div>

      {enablePagination &&
        hasRows &&
        !(hidePaginationOnSinglePage && table.getPageCount() <= 1) && (
          <TablePaginationBar
            table={table}
            showFirstLast={showFirstLastPage}
            disabled={isFetching}
            selectedCount={resolvedSelectedCount}
            total={total}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={handlePageSizeChange}
            size={paginationSize}
            className={cn(
              'border-t border-[var(--color-border-default)] px-3',
              paginationSize === 'sm' ? 'py-1' : 'py-2',
            )}
          />
        )}
    </div>
  );
}
