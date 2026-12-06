import type {
  ColumnDef,
  Row,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import type { CSSProperties, ReactNode } from 'react';

import type { CheckboxProps } from '../../components/Checkbox/Checkbox';
import type { DataGridColumnState } from '../DataGrid/DataGrid.types';
import type { TableDensity } from '../Table/Table';

/**
 * 사용자가 바꾼 컬럼 숨김·순서. DataGrid와 같은 모양이라 저장값을 그대로 주고받을 수 있다
 * (DataTable은 너비 조절이 없어 `columnSizing`은 쓰지 않는다 — 빈 객체로 둔다).
 */
export type DataTableColumnState = DataGridColumnState;

export type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** 행마다 고유 id를 직접 지정한다. 생략하면 원본 배열의 index를 쓴다. */
  getRowId?: (row: TData, index: number) => string;
  isLoading?: boolean;
  /** 로딩 중 보여줄 스켈레톤 행 개수 (기본 5). */
  skeletonRowCount?: number;
  /** 데이터가 없을 때 표시할 내용. 생략하면 기본 EmptyState가 표시된다. */
  emptyState?: ReactNode;

  /** 행을 클릭(또는 포커스 후 Enter)했을 때. 셀 안의 링크·버튼·체크박스 클릭은 제외된다. */
  onRowClick?: (row: TData) => void;
  /** 행마다 추가 클래스를 준다(예: 방금 등록한 행 강조). */
  getRowClassName?: (row: Row<TData>) => string | undefined;

  /** 정렬 상태를 controlled로 관리하고 싶을 때 준다. */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** 서버가 정렬할 때 true — 클라이언트에서 `data`를 다시 정렬하지 않는다. */
  manualSorting?: boolean;
  /**
   * 컬럼의 정렬 기본값(기본 true). false면 컬럼에 `enableSorting`을 따로 주지 않은 모든 헤더가
   * 정렬되지 않고, `enableSorting: true`를 직접 준 컬럼만 켠다. 서버 페이지 목록처럼
   * "현재 페이지만 정렬"이 오해를 부르는 표에서 쓴다.
   */
  enableSorting?: boolean;

  enableRowSelection?: boolean;
  /** 선택 체크박스 크기 (기본 md) — `Checkbox`와 같은 `sm`/`md`. */
  checkboxSize?: CheckboxProps['size'];
  /** 선택된 행(원본 데이터)이 바뀔 때마다 호출된다. */
  onSelectionChange?: (rows: TData[]) => void;
  /**
   * 선택 상태(`{ [rowId]: true }`)를 controlled로 관리하고 싶을 때 준다.
   * 페이지의 테이블과 모달의 테이블처럼 여러 DataTable이 같은 선택을
   * 공유해야 할 때 부모가 들고 내려준다. 같은 선택을 가리키려면 두
   * 테이블에 같은 `getRowId`를 줘야 한다(기본 id는 배열 index다).
   * controlled일 때 사라진 행 id를 선택에서 지우는 일은 부모 몫이다.
   */
  rowSelection?: RowSelectionState;
  /** 선택 상태가 바뀔 때 호출된다. `rowSelection`과 짝으로 쓴다. */
  onRowSelectionChange?: (rowSelection: RowSelectionState) => void;

  enableGlobalFilter?: boolean;
  searchPlaceholder?: string;

  /** 페이지네이션 자체를 끄고 싶을 때 false로 준다 (기본 true). */
  enablePagination?: boolean;
  pageSize?: number;
  /**
   * 서버가 알고 있는 전체 행 개수. 주어지면 `data`가 아직 일부(청크)만
   * 로드된 상태라도 이 값 기준으로 페이지 수를 계산한다(manual pagination).
   */
  total?: number;
  /** 현재 페이지(0-based)를 controlled로 관리하고 싶을 때 준다. */
  pageIndex?: number;
  /** 페이지가 바뀔 때 호출된다. 다음 청크를 가져오는 데 사용한다. */
  onPageChange?: (pageIndex: number) => void;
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
   * 페이지 바에 "N개 선택됨" 표시를 보여줄지 (기본 true).
   * `enableRowSelection`이 꺼져 있으면 어차피 표시되지 않는다.
   * 기본 카운트는 전체 선택된 id 수(`rowSelection`의 true 값 개수)로,
   * 서버 페이지네이션에서 다른 페이지의 선택도 함께 센다.
   */
  showSelectedCount?: boolean;
  /**
   * "N개 선택됨"의 숫자를 직접 지정한다. 서버가 집계한 선택 수를 그대로
   * 보여줘야 할 때(예: 전체 선택이 백엔드에 있다) 쓴다. 생략하면 내부
   * 계산(선택된 id 수)을 쓴다. `showSelectedCount: false`면 무시된다.
   */
  totalSelectedCount?: number;

  /** 행 밀도 (기본 comfortable) — `Table`의 `density`와 같다. */
  density?: TableDensity;
  /** 표 영역의 최대 높이. 주면 표 안에서 세로 스크롤되고 헤더가 고정된다. */
  maxHeight?: CSSProperties['maxHeight'];

  /**
   * 표 위에 "컬럼 설정" 버튼을 띄운다 — 표시/숨김, 드래그로 순서 변경, 초기화(DataGrid와 같은 패널).
   * 숨길 수 없게 하려면 컬럼에 `enableHiding: false`. 패널에 보일 이름은 `meta.label` →
   * 문자열 `header` → 컬럼 id 순. 컬럼을 찾으려면 `accessorKey`나 `id`가 있어야 한다.
   */
  enableColumnSettings?: boolean;
  /** 컬럼 숨김·순서를 controlled로 관리(예: 서버의 사용자 설정에 저장)할 때 준다. */
  columnState?: DataTableColumnState;
  onColumnStateChange?: (state: DataTableColumnState) => void;
  /**
   * 주면 컬럼 설정을 이 키로 localStorage에 저장·복원한다(브라우저별).
   * `columnState`를 controlled로 줄 때는 쓰이지 않는다. 화면마다 다른 키를 쓴다.
   */
  storageKey?: string;

  className?: string;
};
