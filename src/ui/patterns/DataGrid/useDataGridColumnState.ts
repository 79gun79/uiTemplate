'use client';

import type {
  ColumnOrderState,
  ColumnSizingState,
  OnChangeFn,
  Updater,
  VisibilityState,
} from '@tanstack/react-table';
import { useEffect, useMemo } from 'react';

import { useControllableState } from '../_shared/table/useControllableState';
import type { DataGridColumnState, DataGridDensity } from './DataGrid.types';
import {
  EMPTY_COLUMN_STATE,
  normalizeColumnState,
  readStoredColumnState,
  writeStoredColumnState,
} from './dataGridColumnState';

type UseDataGridColumnStateOptions = {
  columnIds: string[];
  /** `meta.defaultHidden`이고 숨길 수 있는 컬럼 id — 표시 여부가 없으면 숨김으로 시작한다. */
  defaultHiddenIds?: readonly string[];
  columnState?: DataGridColumnState;
  onColumnStateChange?: (state: DataGridColumnState) => void;
  storageKey?: string;
};

const NO_DEFAULT_HIDDEN: readonly string[] = [];

function applyUpdater<T>(updater: Updater<T>, current: T): T {
  return typeof updater === 'function'
    ? (updater as (old: T) => T)(current)
    : updater;
}

/**
 * 컬럼 너비·숨김·순서(+ 사용자가 고른 밀도 · 행 수)를 한 덩어리(`DataGridColumnState`)로 관리한다.
 * controlled(`columnState`)면 부모가 저장하고, 아니면 내부 상태 +
 * `storageKey`가 있으면 localStorage에 저장한다.
 */
export function useDataGridColumnState({
  columnIds,
  defaultHiddenIds = NO_DEFAULT_HIDDEN,
  columnState,
  onColumnStateChange,
  storageKey,
}: UseDataGridColumnStateOptions) {
  const [rawState, setRawState, isControlled] = useControllableState(
    columnState,
    onColumnStateChange,
    EMPTY_COLUMN_STATE,
  );

  // SSR 결과와 첫 렌더를 맞추려고 저장값은 마운트 후에 읽는다.
  useEffect(() => {
    if (isControlled || !storageKey) return;
    const stored = readStoredColumnState(storageKey);
    if (stored) setRawState(stored);
    // storageKey가 바뀔 때만 다시 읽는다 — 매 렌더 새로 만들어지는 setter는 제외.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isControlled, storageKey]);

  const state = useMemo(
    () => normalizeColumnState(rawState, columnIds, defaultHiddenIds),
    [rawState, columnIds, defaultHiddenIds],
  );

  const commit = (next: DataGridColumnState) => {
    setRawState(next);
    if (!isControlled && storageKey) {
      writeStoredColumnState(storageKey, next);
    }
  };

  const onColumnSizingChange: OnChangeFn<ColumnSizingState> = (updater) =>
    commit({
      ...state,
      columnSizing: applyUpdater(updater, state.columnSizing),
    });
  const onColumnVisibilityChange: OnChangeFn<VisibilityState> = (updater) =>
    commit({
      ...state,
      columnVisibility: applyUpdater(updater, state.columnVisibility),
    });
  const onColumnOrderChange: OnChangeFn<ColumnOrderState> = (updater) =>
    commit({
      ...state,
      columnOrder: applyUpdater(updater, state.columnOrder),
    });
  // 빈 상태로 되돌리면 normalize가 defaultHidden 컬럼을 다시 숨김으로 채운다.
  const onDensityChange = (density: DataGridDensity) =>
    commit({ ...state, density });
  const onPageSizeChange = (pageSize: number) => commit({ ...state, pageSize });
  const reset = () => commit(EMPTY_COLUMN_STATE);

  return {
    state,
    onColumnSizingChange,
    onColumnVisibilityChange,
    onColumnOrderChange,
    onDensityChange,
    onPageSizeChange,
    reset,
  };
}
