'use client';

import type { Table } from '@tanstack/react-table';

import {
  Pagination,
  PaginationContent,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from '../../../components/Pagination/Pagination';
import { cn } from '../../../utils/cn';
import { TablePageSizeSelect } from './TablePageSizeSelect';

export type TablePaginationBarProps<TData> = {
  table: Table<TData>;
  /** 행 선택을 켰을 때만 넘긴다 — 1개 이상일 때만 "N개 선택됨" 표시(0개면 군더더기라 숨김). */
  selectedCount?: number;
  /** 서버가 알려준 전체 개수. 생략하면 필터 적용 후 행 개수를 쓴다. */
  total?: number;
  /** 처음/끝 페이지로 바로 가는 버튼을 이전/다음 바깥에 보여준다. 기본 false */
  showFirstLast?: boolean;
  /** 페이지 이동을 막는다(데이터를 다시 불러오는 중 등). 모든 이동 버튼이 비활성화된다 */
  disabled?: boolean;
  /** 주면 "전체 N개" 옆에 한 페이지 행 수 선택을 보여준다. `onPageSizeChange` 와 함께 준다 */
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (pageSize: number) => void;
  /** 이동 버튼 높이: md 32px(기본) · sm 28px — 표가 촘촘한 화면에서 페이지 바 높이를 줄일 때 */
  size?: 'md' | 'sm';
  className?: string;
};

/** DataTable·DataGrid 하단의 "N개 선택됨 · 전체 N개" + 이전/다음 페이지 바. */
export function TablePaginationBar<TData>({
  table,
  selectedCount,
  total,
  showFirstLast = false,
  disabled = false,
  pageSizeOptions,
  onPageSizeChange,
  size = 'md',
  className,
}: TablePaginationBarProps<TData>) {
  const canPrevious = !disabled && table.getCanPreviousPage();
  const canNext = !disabled && table.getCanNextPage();
  const disabledClass = 'pointer-events-none opacity-50';
  const small = size === 'sm';
  // sm: 아이콘 버튼은 28px 정사각, 이전/다음은 높이만 28px
  const iconLinkClass = small ? 'size-7' : undefined;
  const textLinkClass = small
    ? 'h-7 text-[length:var(--text-body-sm)]'
    : undefined;
  const showPageSize =
    pageSizeOptions !== undefined &&
    pageSizeOptions.length > 1 &&
    onPageSizeChange !== undefined;

  // 좁은 화면에서도 개수는 왼쪽·이동은 오른쪽 한 줄. 폭이 모자라 줄이 넘어가도 이동은 오른쪽 끝에 붙는다
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-2',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <p className="text-[length:var(--text-body-sm)] text-[var(--color-text-tertiary)]">
          {selectedCount !== undefined &&
            selectedCount > 0 &&
            `${selectedCount}개 선택됨 · `}
          전체 {total ?? table.getFilteredRowModel().rows.length}개
        </p>
        {showPageSize && (
          <TablePageSizeSelect
            value={table.getState().pagination.pageSize}
            options={pageSizeOptions}
            onChange={onPageSizeChange}
          />
        )}
      </div>

      <Pagination className="mx-0 ml-auto w-auto">
        <PaginationContent>
          {showFirstLast && (
            <PaginationItem>
              <PaginationFirst
                href="#"
                aria-disabled={!canPrevious}
                className={cn(iconLinkClass, !canPrevious && disabledClass)}
                onClick={(event) => {
                  event.preventDefault();
                  table.setPageIndex(0);
                }}
              />
            </PaginationItem>
          )}
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={!canPrevious}
              className={cn(textLinkClass, !canPrevious && disabledClass)}
              onClick={(event) => {
                event.preventDefault();
                table.previousPage();
              }}
            />
          </PaginationItem>
          <PaginationItem>
            <span
              className={cn(
                'px-2 text-[var(--color-text-secondary)]',
                small ? 'text-[length:var(--text-body-sm)]' : 'text-sm',
              )}
            >
              {table.getState().pagination.pageIndex + 1} /{' '}
              {table.getPageCount() || 1}
            </span>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={!canNext}
              className={cn(textLinkClass, !canNext && disabledClass)}
              onClick={(event) => {
                event.preventDefault();
                table.nextPage();
              }}
            />
          </PaginationItem>
          {showFirstLast && (
            <PaginationItem>
              <PaginationLast
                href="#"
                aria-disabled={!canNext}
                className={cn(iconLinkClass, !canNext && disabledClass)}
                onClick={(event) => {
                  event.preventDefault();
                  table.setPageIndex(table.getPageCount() - 1);
                }}
              />
            </PaginationItem>
          )}
        </PaginationContent>
      </Pagination>
    </div>
  );
}
