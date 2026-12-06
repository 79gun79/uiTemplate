'use client';

import type { RowSelectionState, Table, Updater } from '@tanstack/react-table';
import { useEffect, useMemo, useRef } from 'react';

/**
 * 선택 상태에서 더 이상 존재하지 않는 행 id를 걷어낸다.
 * 바뀐 게 없으면 같은 참조를 돌려줘 불필요한 상태 갱신을 막는다.
 */
export function pruneRowSelection(
  selection: RowSelectionState,
  existingIds: Record<string, unknown>,
): RowSelectionState {
  const entries = Object.entries(selection);
  const kept = entries.filter(([id]) => existingIds[id] !== undefined);
  return kept.length === entries.length ? selection : Object.fromEntries(kept);
}

type UseRowSelectionSyncOptions<TData> = {
  table: Table<TData>;
  data: TData[];
  rowSelection: RowSelectionState;
  isControlled: boolean;
  setRowSelection: (updater: Updater<RowSelectionState>) => void;
  onSelectionChange?: (rows: TData[]) => void;
};

/**
 * 선택 상태(`{ [rowId]: true }`)를 원본 행 배열로 풀어내고, 선택된 행이
 * 바뀔 때마다 `onSelectionChange`로 알린다. 선택은 현재 페이지·필터와 무관하게
 * 전체 `data` 기준(core row model)으로 해석한다.
 */
export function useRowSelectionSync<TData>({
  table,
  data,
  rowSelection,
  isControlled,
  setRowSelection,
  onSelectionChange,
}: UseRowSelectionSyncOptions<TData>): TData[] {
  // `data`가 바뀌어(예: 뮤테이션 후 목록 갱신) 이전에 선택했던 행이 더 이상
  // 없을 수 있다 — `table.getRow(id)`는 없는 id에 그냥 throw하므로, 안전한
  // `rowsById` 조회로 없는 행은 건너뛴다.
  const { selectedRows, selectedKey } = useMemo(() => {
    const rowsById = table.getCoreRowModel().rowsById;
    const ids = Object.keys(rowSelection).filter(
      (id) => rowSelection[id] && rowsById[id] !== undefined,
    );
    return {
      selectedRows: ids.map((id) => rowsById[id].original),
      // 선택 순서와 무관하게 "어떤 행들이 선택됐는지"만 비교하려고 정렬한다.
      selectedKey: [...ids].sort().join('\u0000'),
    };
    // `table` 참조는 고정이라 `data`가 바뀐 것을 따로 알려줘야 한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection, table, data]);

  // 선택 상태 자체에도 사라진 행의 id가 남아 있으면 "N개 선택됨" 표시나
  // 다음 선택 계산이 계속 그 유령 id를 끌고 다니게 된다 — data가 바뀔
  // 때마다 더 이상 존재하지 않는 id는 선택에서 지운다. controlled일 때는
  // 부모가 상태의 주인이므로(모달처럼 data가 부분 집합일 수 있다) 건드리지 않는다.
  useEffect(() => {
    if (isControlled) return;
    const pruned = pruneRowSelection(
      rowSelection,
      table.getCoreRowModel().rowsById,
    );
    if (pruned !== rowSelection) {
      setRowSelection(pruned);
    }
    // setRowSelection은 매 렌더 새로 만들어지므로 deps에서 뺀다 — pruned
    // 비교로 멱등하니 최신 클로저가 아니어도 결과가 같다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, table, rowSelection, isControlled]);

  // `data`가 매 렌더 새 배열이면(예: 로딩 중 `items ?? []`) selectedRows도 매번
  // 새 배열이 된다. 그때마다 알리면 부모가 onSelectionChange로 setState하는 순간
  // 무한 렌더링이 되므로, 선택된 행 id 집합이 직전에 알린 것과 다를 때만 알린다.
  // 같은 이유로 onSelectionChange 함수 참조만 바뀐 경우에도 다시 알리지 않는다.
  const notifiedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (notifiedKeyRef.current === selectedKey) return;
    notifiedKeyRef.current = selectedKey;
    onSelectionChange?.(selectedRows);
  }, [selectedKey, selectedRows, onSelectionChange]);

  return selectedRows;
}
