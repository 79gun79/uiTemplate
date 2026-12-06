'use client';

import type { OnChangeFn, PaginationState } from '@tanstack/react-table';

import { useControllableState } from './useControllableState';

type UseControllablePageIndexOptions = {
  pageIndex?: number;
  onPageChange?: (pageIndex: number) => void;
  pageSize: number;
};

/**
 * 페이지 크기는 prop으로만 받고, 현재 페이지(0-based)만 controlled/uncontrolled로
 * 다룬다. TanStack의 `onPaginationChange`에 바로 넘길 수 있는 핸들러를 돌려준다.
 */
export function useControllablePageIndex({
  pageIndex: pageIndexProp,
  onPageChange,
  pageSize,
}: UseControllablePageIndexOptions) {
  const [pageIndex, setPageIndex] = useControllableState(
    pageIndexProp,
    onPageChange,
    0,
  );

  const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next =
      typeof updater === 'function'
        ? updater({ pageIndex, pageSize })
        : updater;
    setPageIndex(next.pageIndex);
  };

  return { pageIndex, onPaginationChange };
}
