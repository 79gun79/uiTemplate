import type {
  ColumnDef,
  ColumnOrderState,
  ColumnSizingState,
  Row,
  RowSelectionState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';

import type { CheckboxProps } from '../../components/Checkbox/Checkbox';

/**
 * 셀 값의 종류. `cell`을 직접 주지 않은 컬럼은 이 타입으로 기본 포맷·정렬이
 * 정해진다 — number/currency는 천 단위 콤마 + 오른쪽 정렬, date는 가운데 정렬.
 */
export type DataGridColumnType = 'text' | 'number' | 'currency' | 'date';

export type DataGridAlign = 'left' | 'center' | 'right';

export type DataGridDateFormat = 'YYYY-MM-DD' | 'YY-MM-DD';

/**
 * DataGrid 전용 컬럼 설정. TanStack `ColumnDef.meta`에 넣는다 — 전역
 * `ColumnMeta` 타입 확장(module augmentation)은 다른 테이블의 meta와 충돌할 수
 * 있어 쓰지 않는다.
 */
export type DataGridColumnMeta = {
  /** 기본 `text`. */
  type?: DataGridColumnType;
  /** 생략하면 `type`에 따라 정해진다. 헤더에도 같은 정렬이 적용된다. */
  align?: DataGridAlign;
  /**
   * 컬럼 고정. 가로 스크롤해도 이 컬럼은 그리드의 왼쪽/오른쪽 끝에 붙어 있다
   * — 수주번호처럼 "어느 행인지" 알려주는 컬럼이나, 합계·액션처럼 항상 보여야
   * 하는 컬럼에 쓴다. 생략하면 다른 컬럼과 함께 스크롤된다.
   *
   * - 고정 컬럼은 정의한 위치와 상관없이 `left`는 맨 앞, `right`는 맨 뒤로
   *   옮겨진다. 같은 쪽끼리는 `columns`에 적은 순서를 따른다.
   * - 여러 컬럼을 고정할 수 있다. 고정 영역이 넓을수록 스크롤 영역이 좁아진다.
   * - `enableRowSelection`의 체크박스 컬럼은 항상 맨 왼쪽에 자동 고정된다.
   * - 컬럼 합계 너비가 그리드보다 좁아 가로 스크롤이 없으면 보이는 차이가 없다.
   * - 컬럼을 찾으려면 `accessorKey`나 `id`가 있어야 한다(표시용 컬럼은 `id`).
   */
  pin?: 'left' | 'right';
  /**
   * 그리드가 컬럼 너비 합보다 넓을 때 남는 폭을 이 컬럼에도 나눌지(기본 true).
   * `enableResizing: false`(폭 고정) 컬럼과 고정(`pin`) 컬럼은 이 값과 상관없이 늘어나지 않는다
   * — 작업 버튼 열처럼 폭을 정해 둔 칸이 넓은 화면에서 휑해지지 않게.
   * 늘어날 컬럼이 하나도 없으면 예전처럼 모든 컬럼이 비율대로 늘어난다.
   */
  grow?: boolean;
  /** `currency` 단위 (기본 '원'). */
  currencyUnit?: string;
  /** `date` 표시 형식 (기본 'YYYY-MM-DD'). */
  dateFormat?: DataGridDateFormat;
  /** 넘치는 내용을 말줄임할지 (기본 true). false면 줄바꿈한다. */
  truncate?: boolean;
  /**
   * 컬럼 설정 패널에 보일 이름. 생략하면 `header`가 문자열일 때 그것을,
   * 아니면 컬럼 id를 쓴다.
   */
  label?: string;
  /**
   * 저장된 컬럼 설정이 없을 때 숨긴 채 시작한다. 사용자는 "컬럼 설정" 패널에서
   * 켤 수 있다 — 별칭·수정 일시처럼 가끔만 보는 보조 컬럼에 쓴다.
   *
   * - 저장값(`storageKey`·`columnState`)에 이 컬럼의 표시 여부가 있으면 그 값을 따른다.
   *   저장값은 있는데 이 컬럼의 키가 없으면(나중에 추가된 컬럼) 숨긴 채 시작한다.
   * - 패널의 "초기화"를 누르면 다시 숨겨진다.
   * - 컬럼에 `enableHiding: false`가 있으면 무시된다(항상 보인다) — 숨긴 뒤 켤 방법이 없기 때문이다.
   * - `enableColumnSettings`가 꺼져 있으면 사용자가 켤 수 없으므로 함께 쓴다.
   */
  defaultHidden?: boolean;
};

/**
 * 사용자가 바꾼 컬럼 너비·숨김·순서. 화면별로 저장해 두었다가 다시 넘기면
 * 같은 배치로 복원된다. 키는 컬럼 id(`id` 또는 `accessorKey`).
 * 빈 `columnOrder`는 정의 순서 그대로라는 뜻이다.
 */
export type DataGridColumnState = {
  columnSizing: ColumnSizingState;
  columnVisibility: VisibilityState;
  columnOrder: ColumnOrderState;
  /** 사용자가 고른 행 밀도(`enableDensitySettings`). 없으면 `density` prop 을 따른다. */
  density?: DataGridDensity;
  /** 사용자가 고른 한 페이지 행 수(`pageSizeOptions`). 목록에 없으면 `pageSize` prop 을 따른다. */
  pageSize?: number;
};

/**
 * `meta`를 DataGrid 설정으로 좁힌 ColumnDef. 너비는 TanStack의 `size`
 * (기본 150, px)를 그대로 쓴다.
 */
export type DataGridColumnDef<TData, TValue = unknown> = ColumnDef<
  TData,
  TValue
> & {
  meta?: DataGridColumnMeta;
};

/**
 * 행 높이·글자 크기. dense(28px·11px) < compact(32px·12px, 기본) <
 * standard(40px·14px).
 */
export type DataGridDensity = 'dense' | 'compact' | 'standard';

/** DataGrid가 전달하는 행 ref는 가상화 측정용 콜백이다. */
export type DataGridRowRenderProps = ComponentPropsWithoutRef<'tr'> & {
  ref?: (element: HTMLTableRowElement | null) => void;
};

export type DataGridProps<TData, TValue = unknown> = {
  columns: DataGridColumnDef<TData, TValue>[];
  data: TData[];
  /** 행마다 고유 id를 직접 지정한다. 생략하면 원본 배열의 index를 쓴다. */
  getRowId?: (row: TData, index: number) => string;
  /** 행 높이·글자 크기 (기본 compact). 한 화면에 더 많이 보여줘야 하면 dense, 여유 있게 보여주려면 standard. */
  density?: DataGridDensity;
  /**
   * 그리드 스크롤 영역의 최대 높이. 주면 세로 스크롤 시 헤더(와 합계 행)가
   * 고정된다. 생략하면 높이 제한 없이 페이지가 스크롤된다.
   */
  maxHeight?: CSSProperties['maxHeight'];
  /** 값이 비어 있는(null/undefined/'') 셀에 보여줄 내용 (기본 '-'). */
  emptyCellPlaceholder?: ReactNode;

  isLoading?: boolean;
  /** 로딩 중 보여줄 스켈레톤 행 개수 (기본 10). */
  skeletonRowCount?: number;
  /** 데이터가 없을 때 표시할 내용. 생략하면 기본 EmptyState가 표시된다. */
  emptyState?: ReactNode;

  /** 그리드 위 바(예: "조회 결과 22건 · 금액 단위: 원"). 테두리 안쪽에 붙는다. */
  toolbar?: ReactNode;

  /** 행을 클릭(또는 포커스 후 Enter)했을 때. 셀 안의 링크·버튼·체크박스 클릭은 제외된다. */
  onRowClick?: (row: TData) => void;
  /** 행마다 추가 클래스를 준다(예: 방금 등록한 행 강조). */
  getRowClassName?: (row: Row<TData>) => string | undefined;
  /** 기본 행의 셀·이벤트·가상화 ref를 유지하며 tr 렌더링을 확장한다. */
  renderRow?: (row: Row<TData>, props: DataGridRowRenderProps) => ReactNode;

  /** 정렬 상태를 controlled로 관리하고 싶을 때 준다. */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** 서버가 정렬할 때 true — 클라이언트에서 `data`를 다시 정렬하지 않는다. */
  manualSorting?: boolean;
  /**
   * 컬럼의 정렬 기본값(기본 true). false 로 주면 컬럼에 `enableSorting` 을 따로 주지 않은
   * 모든 헤더가 정렬되지 않고, 컬럼이 `enableSorting: true` 를 직접 주면 그 컬럼만 켠다.
   * 서버 페이지 단위 목록처럼 "현재 페이지만 정렬"이 오해를 부르는 표에서 쓴다.
   */
  enableSorting?: boolean;

  enableRowSelection?: boolean;
  /** 선택 체크박스 크기 (기본 sm). */
  checkboxSize?: CheckboxProps['size'];
  /** 선택된 행(원본 데이터)이 바뀔 때마다 호출된다. */
  onSelectionChange?: (rows: TData[]) => void;
  /**
   * 선택 상태(`{ [rowId]: true }`)를 controlled로 관리하고 싶을 때 준다.
   * DataTable과 같은 계약이다 — 같은 선택을 공유하려면 같은 `getRowId`를 준다.
   */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (rowSelection: RowSelectionState) => void;

  /** 페이지네이션 자체를 끄고 싶을 때 false로 준다 (기본 true). */
  enablePagination?: boolean;
  /** 페이지 바에 처음/끝 페이지로 바로 가는 버튼을 추가한다 (기본 false). */
  showFirstLastPage?: boolean;
  /**
   * 데이터를 다시 불러오는 중(예: 서버 페이지를 바꾸는 중)이면 true — 페이지 이동 버튼이 비활성화돼
   * 응답이 오기 전에 연타해도 요청이 쌓이지 않는다. 행은 그대로 보이므로 `isLoading`(스켈레톤)과 다르다.
   */
  isFetching?: boolean;
  /** 페이지가 1개 이하면 페이지 바(전체 N개 + 이동 버튼)를 숨긴다 (기본 false). */
  hidePaginationOnSinglePage?: boolean;
  /**
   * 페이지 바 크기 (기본 `md`). `sm` 이면 위아래 여백과 이동 버튼(28px)을 줄여 바 높이가 48 → 36px 가 된다.
   * 표 위 · 상세 아래처럼 세로 공간이 빠듯한 화면용.
   */
  paginationSize?: 'md' | 'sm';

  /**
   * 페이지 바에 "N개 선택됨" 표시를 보여줄지 (기본 true). 고른 행이 0개면 켜 두어도 보이지 않는다.
   * `enableRowSelection`이 꺼져 있으면 어차피 표시되지 않는다.
   * 기본 카운트는 전체 선택된 id 수(`rowSelection`의 true 값 개수)로,
   * 서버 페이지네이션에서 다른 페이지의 선택도 함께 센다.
   */
  showSelectedCount?: boolean;
  /**
   * "N개 선택됨"의 숫자를 직접 지정한다. 서버가 집계한 선택 수를 그대로
   * 보여줘야 할 때 쓴다. 생략하면 내부 계산(선택된 id 수)을 쓴다.
   * `showSelectedCount: false`면 무시된다.
   */
  totalSelectedCount?: number;
  /** 기본 20. `pageSizeOptions` 를 주면 사용자가 고르기 전의 기본값이다. */
  pageSize?: number;
  /**
   * 주면 페이지 바에 한 페이지 행 수 선택(예: `[10, 20, 50]`)을 띄운다.
   * 고른 값은 컬럼 설정과 함께 저장되고(`storageKey` · `columnState`), "초기화"하면 `pageSize` 로 돌아간다.
   * 바꾸면 첫 페이지로 간다 — 서버 페이지네이션이면 `onPageChange(0)` 이 불리니 부모는 행 수도 함께
   * 받아야 한다(`onPageSizeChange`).
   */
  pageSizeOptions?: readonly number[];
  /** false면 행 수의 내부 저장·복원을 끈다. 서버 목록에서 pageSize/onPageSizeChange를 원본으로 쓸 때 지정한다. */
  persistPageSize?: boolean;
  onPageSizeChange?: (pageSize: number) => void;
  /** 서버가 알고 있는 전체 행 개수. 주면 manual pagination으로 동작한다. */
  total?: number;
  /** 현재 페이지(0-based)를 controlled로 관리하고 싶을 때 준다. */
  pageIndex?: number;
  onPageChange?: (pageIndex: number) => void;

  /**
   * 헤더 오른쪽 끝을 드래그해 너비를 바꾼다(더블클릭하면 원래 너비).
   * 컬럼별로 막으려면 `enableResizing: false`, 범위는 `minSize`/`maxSize`.
   */
  enableColumnResizing?: boolean;
  /**
   * 툴바에 "컬럼 설정" 버튼을 띄운다 — 표시/숨김, 드래그로 순서 변경, 초기화.
   * 숨길 수 없게 하려면 컬럼에 `enableHiding: false`. 고정 컬럼은 같은 쪽
   * 안에서만 순서를 바꿀 수 있다.
   */
  enableColumnSettings?: boolean;
  /**
   * 설정 패널에서 사용자가 행 밀도(촘촘 · 보통 · 넓게)를 고르게 한다(기본 false).
   * 고른 값은 컬럼 설정과 함께 저장되고(`storageKey` · `columnState`), "초기화"하면 `density` prop 으로 돌아간다.
   * 켜면 `enableColumnSettings` 가 꺼져 있어도 설정 버튼이 보인다(밀도 선택만).
   */
  enableDensitySettings?: boolean;
  /** 컬럼 너비·숨김·순서를 controlled로 관리(예: 서버의 사용자 설정에 저장)할 때 준다. */
  columnState?: DataGridColumnState;
  onColumnStateChange?: (state: DataGridColumnState) => void;
  /**
   * 주면 컬럼 설정을 이 키로 localStorage에 저장·복원한다(브라우저별).
   * `columnState`를 controlled로 줄 때는 쓰이지 않는다. 화면마다 다른 키를 쓴다.
   */
  storageKey?: string;

  /**
   * 보이는 행만 DOM에 그린다 — 페이지 없이 수천 행을 보여줄 때.
   * 스크롤 영역이 있어야 하므로 `maxHeight`가 없으면 꺼진 것처럼 동작한다.
   */
  enableVirtualization?: boolean;

  className?: string;
};
