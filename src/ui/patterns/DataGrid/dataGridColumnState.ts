import type { VisibilityState } from '@tanstack/react-table';

import type { DataGridColumnState, DataGridDensity } from './DataGrid.types';

const DENSITIES: readonly DataGridDensity[] = ['dense', 'compact', 'standard'];
const isDensity = (x: unknown): x is DataGridDensity =>
  typeof x === 'string' && (DENSITIES as readonly string[]).includes(x);

export const EMPTY_COLUMN_STATE: DataGridColumnState = {
  columnSizing: {},
  columnVisibility: {},
  columnOrder: [],
};

// 저장값 검증 — 세 필드만이라 손으로 검사한다. 예전엔 zod 스키마였는데, DataGrid를 쓰는 모든 화면이
// 검증 라이브러리 전체(번들 ~100KB)를 함께 받았다. 규칙은 같다: 너비는 양의 유한수, 표시는 boolean,
// 순서는 문자열 배열, 밀도(선택)는 dense · compact · standard, 행 수(선택)는 양의 정수이고, 모르는 필드는 버린다.
const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function recordOf<T>(
  v: unknown,
  isValue: (x: unknown) => x is T,
): Record<string, T> | null {
  if (!isPlainObject(v)) return null;
  return Object.values(v).every(isValue) ? (v as Record<string, T>) : null;
}

const isPositiveNumber = (x: unknown): x is number =>
  typeof x === 'number' && Number.isFinite(x) && x > 0;
const isBoolean = (x: unknown): x is boolean => typeof x === 'boolean';
const isPageSize = (x: unknown): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x > 0;

function parseColumnState(v: unknown): DataGridColumnState | null {
  if (!isPlainObject(v)) return null;
  const columnSizing = recordOf(v.columnSizing, isPositiveNumber);
  const columnVisibility = recordOf(v.columnVisibility, isBoolean);
  const { columnOrder } = v;
  if (!columnSizing || !columnVisibility) return null;
  if (
    !Array.isArray(columnOrder) ||
    !columnOrder.every((id) => typeof id === 'string')
  ) {
    return null;
  }
  // 밀도 · 행 수는 선택 값 — 모르는 값이면 버리고 나머지 설정은 살린다
  return {
    columnSizing,
    columnVisibility,
    columnOrder,
    ...(isDensity(v.density) && { density: v.density }),
    ...(isPageSize(v.pageSize) && { pageSize: v.pageSize }),
  };
}

function pickKnown<T>(
  record: Record<string, T>,
  known: Set<string>,
): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record).filter(([id]) => known.has(id)),
  );
}

/**
 * `meta.defaultHidden` 컬럼 중 표시 여부가 정해지지 않은 것만 숨김(false)으로 채운다.
 * 저장값에 키가 있으면(사용자가 켰거나 껐으면) 그 값을 그대로 둔다.
 */
function withDefaultHidden(
  visibility: VisibilityState,
  defaultHiddenIds: readonly string[],
): VisibilityState {
  const missing = defaultHiddenIds.filter((id) => !(id in visibility));
  if (missing.length === 0) return visibility;
  return {
    ...Object.fromEntries(missing.map((id) => [id, false])),
    ...visibility,
  };
}

/**
 * 저장된 설정을 지금의 컬럼 목록에 맞춘다 — 그새 없어진 컬럼의 값은 버리고,
 * 순서가 저장돼 있으면 새로 생긴 컬럼을 정의 순서대로 뒤에 붙인다.
 * 빈 `columnOrder`는 "정의 순서 그대로"라는 뜻이라 그대로 둔다.
 * `defaultHiddenIds`(기본 숨김 컬럼) 중 표시 여부가 없는 컬럼은 숨김으로 채운다
 * — 저장값이 없을 때·초기화했을 때·나중에 추가된 컬럼 모두 같은 규칙이다.
 */
export function normalizeColumnState(
  state: DataGridColumnState,
  columnIds: string[],
  defaultHiddenIds: readonly string[] = [],
): DataGridColumnState {
  const known = new Set(columnIds);
  const ordered = state.columnOrder.filter((id) => known.has(id));
  const columnOrder =
    ordered.length === 0
      ? []
      : [...ordered, ...columnIds.filter((id) => !ordered.includes(id))];

  return {
    columnSizing: pickKnown(state.columnSizing, known),
    columnVisibility: withDefaultHidden(
      pickKnown(state.columnVisibility, known),
      defaultHiddenIds.filter((id) => known.has(id)),
    ),
    columnOrder,
    ...(state.density && { density: state.density }),
    ...(state.pageSize && { pageSize: state.pageSize }),
  };
}

/** 빈 순서면 정의 순서를 돌려준다 — 설정 패널·고정 컬럼 정렬이 항상 전체 순서를 쓰게. */
export function resolveColumnOrder(
  state: DataGridColumnState,
  columnIds: string[],
): string[] {
  return state.columnOrder.length > 0 ? state.columnOrder : columnIds;
}

const STORAGE_PREFIX = 'ui-template:data-grid:';

/**
 * localStorage에서 읽는다. 다른 버전이 남긴 값이거나 사용자가 손댄 값일 수
 * 있으니 스키마로 검증하고, 읽기 실패(시크릿 모드·차단 등)는 저장값이 없는
 * 것으로 본다 — 그리드는 기본 설정으로 정상 동작해야 한다.
 */
export function readStoredColumnState(
  storageKey: string,
): DataGridColumnState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey);
    if (raw === null) return null;
    return parseColumnState(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** 쓰기 실패(용량 초과·차단)는 조용히 넘긴다 — 설정 저장은 편의 기능이다. */
export function writeStoredColumnState(
  storageKey: string,
  state: DataGridColumnState,
): void {
  try {
    window.localStorage.setItem(
      STORAGE_PREFIX + storageKey,
      JSON.stringify(state),
    );
  } catch {
    // 저장하지 못해도 이번 세션의 화면 상태는 그대로 유지된다.
  }
}
