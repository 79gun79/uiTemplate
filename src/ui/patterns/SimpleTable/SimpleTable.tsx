'use client';

/**
 * SimpleTable — 펼친 영역 · 상세 안의 **하위 표**용 가벼운 표.
 *
 * DataGrid 는 화면의 주 목록용(열 설정 · 행 간격 · 너비 저장 · 페이지 바)이라 하위 표에 쓰면
 * 머리 버튼 · 페이지 바 · 테두리가 겹겹이 쌓인다. SimpleTable 은 그런 장치 없이:
 *  - 바깥 테두리 · 머리 배경 없음 — 작은 회색 머리 글자 + 얇은 행 구분선만
 *  - 숫자 칸(numeric)은 오른쪽 정렬 · 고정폭 숫자, 긴 칸은 말줄임 + title
 *  - 페이지 바 대신 「N건 더 보기」(maxRows — 받은 행 안에서 / total + onLoadMore — 더 받아 오기)
 *  - 필요할 때만: 행 누르기(onRowClick · Enter/Space) · 체크 선택(selection) · 오른쪽 동작 칸(rowAction)
 *  - 색은 정해진 tone 만(자유 className 없음 — 앱마다 색이 흩어지지 않게):
 *    행 배경 rowTone(muted · accent · success · warning · error), 머리 배경 headerTone(none · subtle · muted)
 *
 * 정렬 · 열 숨김 · 너비 조절이 필요하면 DataGrid 를 쓴다.
 */
import type { ReactNode } from 'react';
import { useState } from 'react';

import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { cn } from '../../utils/cn';

export type SimpleTableColumn<T> = {
  key: string;
  header: ReactNode;
  render: (row: T, index: number) => ReactNode;
  /** 숫자 칸 — 오른쪽 정렬 · 고정폭 숫자 */
  numeric?: boolean;
  align?: 'left' | 'center' | 'right';
  /** 칸 너비(px 숫자 또는 CSS 길이). 없으면 남는 폭을 나눈다 */
  width?: number | string;
  /** 말줄임 칸의 전체 글자(마우스를 올리면 보임) */
  title?: (row: T) => string | undefined;
  className?: string;
};

/**
 * 행 상태색 — 배경은 각 의미의 옅은(subtle) 토큰, muted 는 옅은 회색 + 흐린 글자(취소 · 사용 중지).
 * 정상 행은 tone 없이(UI 원칙: 색은 이상 · 강조 상태에만).
 */
export type SimpleTableRowTone =
  | 'muted'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error';

/** 머리 줄 배경 — 기본 none(배경 없이 회색 글자만) */
export type SimpleTableHeaderTone = 'none' | 'subtle' | 'muted';

export type SimpleTableSelection<T> = {
  /** 고른 행 키 */
  selected: readonly string[];
  onChange: (next: string[]) => void;
  /** 고를 수 없는 행(체크박스 비활성) */
  isSelectable?: (row: T) => boolean;
};

export type SimpleTableProps<T> = {
  columns: SimpleTableColumn<T>[];
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  /** 화면 읽기용 표 이름(필수 — 하위 표가 여러 개라 구분이 필요) */
  'aria-label': string;
  /** 행이 없을 때 */
  emptyText?: ReactNode;
  /** 처음 보일 최대 행 — 넘으면 아래 「N건 더 보기」 / 「접기」 */
  maxRows?: number;
  /** 서버 전체 건수가 받은 행보다 많을 때 — 「N건 더 보기」가 onLoadMore 를 부른다 */
  total?: number;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  onRowClick?: (row: T) => void;
  /** 강조할 행 키(열어 둔 상세 등) */
  activeRowKey?: string | null;
  /** 행 상태색(없으면 기본). 열어 둔 행(activeRowKey) 강조가 tone 보다 앞선다 */
  rowTone?: (row: T) => SimpleTableRowTone | undefined;
  /** 머리 줄 배경(기본 none) */
  headerTone?: SimpleTableHeaderTone;
  selection?: SimpleTableSelection<T>;
  /** 오른쪽 끝 동작 칸(버튼 등) — 행 누르기와 겹치지 않게 클릭 전파를 막는다 */
  rowAction?: (row: T) => ReactNode;
  /** 동작 칸 너비(px, 기본 96) — 버튼이 칸 밖으로 넘치지 않게 */
  rowActionWidth?: number;
  /**
   * 동작 칸을 언제 보일지 — 기본 hover: 마우스를 올린 행 · 키보드 초점 · 열어 둔 행에서만
   * (행마다 같은 버튼이 늘어서 어지럽지 않게, 마우스가 없는 기기는 늘 보임). always: 늘 보임.
   */
  rowActionReveal?: 'hover' | 'always';
  /**
   * 표를 칸 너비 합만큼만 쓴다(기본은 가로 전체를 채움). 칸 수가 적은 하위 표에서
   * 이름과 숫자 사이가 텅 비지 않게. 너비를 안 준 칸은 160px 로 본다.
   */
  fit?: boolean;
  /** 좁은 자리에서 가로 스크롤이 생길 최소 너비(px) */
  minWidth?: number;
  /**
   * 표 안에서 세로 스크롤 — 머리 줄은 위에 고정된다. 숫자(px) · CSS 길이면 그 높이까지,
   * 'fill' 이면 부모(세로 flex) 남은 높이를 채운다(창 본문처럼 높이가 정해진 자리).
   * 생략하면 표는 늘어나고 바깥이 스크롤한다(머리 고정 없음).
   */
  scrollHeight?: number | string | 'fill';
  /** 표 안 스크롤일 때 맨 아래 여백(px) — 표 위에 띄운 버튼이 마지막 행을 가리지 않게 */
  scrollPaddingBottom?: number;
  className?: string;
};

const ALIGN_CLASS = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

const ROW_TONE_CLASS: Record<SimpleTableRowTone, string> = {
  muted: 'bg-[var(--color-bg-subtle)] text-[var(--color-text-tertiary)]',
  accent: 'bg-[var(--color-bg-accent-subtle)]',
  success: 'bg-[var(--color-bg-success-subtle)]',
  warning: 'bg-[var(--color-bg-warning-subtle)]',
  error: 'bg-[var(--color-bg-error-subtle)]',
};

const HEADER_TONE_CLASS: Record<SimpleTableHeaderTone, string> = {
  none: '',
  subtle: 'bg-[var(--color-bg-subtle)]',
  muted: 'bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]',
};

/** fit 일 때 너비를 안 준 칸 · 체크 칸 */
const FIT_DEFAULT_WIDTH = 160;
const SELECT_WIDTH = 32;

const pxOf = (width: number | string | undefined) =>
  typeof width === 'number' ? width : FIT_DEFAULT_WIDTH;

const widthStyle = (width: number | string | undefined) =>
  width === undefined
    ? undefined
    : { width: typeof width === 'number' ? `${width}px` : width };

export function SimpleTable<T>({
  columns,
  rows,
  rowKey,
  'aria-label': ariaLabel,
  emptyText = '없음',
  maxRows,
  total,
  onLoadMore,
  loadingMore = false,
  onRowClick,
  activeRowKey,
  rowTone,
  headerTone = 'none',
  selection,
  rowAction,
  rowActionWidth = 96,
  rowActionReveal = 'hover',
  fit = false,
  minWidth,
  scrollHeight,
  scrollPaddingBottom,
  className,
}: SimpleTableProps<T>) {
  const [expanded, setExpanded] = useState(false);

  const clipped =
    maxRows !== undefined && !expanded && rows.length > maxRows
      ? rows.slice(0, maxRows)
      : rows;
  const hiddenCount = rows.length - clipped.length;
  const remoteMore =
    onLoadMore && total !== undefined ? Math.max(total - rows.length, 0) : 0;

  const keys = rows.map((row, index) => rowKey(row, index));
  const selectableKeys = selection
    ? rows
        .map((row, index) => ({ row, key: keys[index] }))
        .filter(({ row }) => selection.isSelectable?.(row) ?? true)
        .map(({ key }) => key)
    : [];
  const pickedCount = selection
    ? selectableKeys.filter((key) => selection.selected.includes(key)).length
    : 0;
  const allState =
    pickedCount === 0
      ? false
      : pickedCount === selectableKeys.length
        ? true
        : ('indeterminate' as const);

  const toggleAll = () => {
    if (!selection) return;
    const rest = selection.selected.filter(
      (key) => !selectableKeys.includes(key),
    );
    selection.onChange(allState === true ? rest : [...rest, ...selectableKeys]);
  };
  const toggle = (key: string, checked: boolean) => {
    if (!selection) return;
    selection.onChange(
      checked
        ? [...selection.selected, key]
        : selection.selected.filter((k) => k !== key),
    );
  };

  const colCount = columns.length + (selection ? 1 : 0) + (rowAction ? 1 : 0);
  // table-fixed 는 표 너비가 정해져야 칸 너비대로 그린다 — fit 이면 칸 너비 합
  const fitWidth = fit
    ? columns.reduce((sum, column) => sum + pxOf(column.width), 0) +
      (selection ? SELECT_WIDTH : 0) +
      (rowAction ? rowActionWidth : 0)
    : undefined;

  const scrolls = scrollHeight !== undefined;
  const fill = scrollHeight === 'fill';

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col',
        fill && 'min-h-0 flex-1',
        className,
      )}
    >
      {/* 표 안 스크롤이면 이 칸이 가로 · 세로 스크롤 칸이 되고 머리 줄이 그 위쪽에 붙는다 */}
      <div
        className={cn(
          'scrollbar-thin',
          // 표 안 스크롤이면 스크롤바 자리를 미리 비워 둔다 — 행이 늘어 스크롤바가 생길 때
          // 표 너비가 그만큼 줄었다 늘었다 하지 않게(탭 · 필터로 행 수가 바뀌는 모달)
          scrolls
            ? 'overflow-auto [scrollbar-gutter:stable]'
            : 'overflow-x-auto',
          fill && 'min-h-0 flex-1',
        )}
        style={{
          ...(scrolls &&
            !fill && {
              maxHeight:
                typeof scrollHeight === 'number'
                  ? `${scrollHeight}px`
                  : scrollHeight,
            }),
          ...(scrolls &&
            scrollPaddingBottom !== undefined && {
              paddingBottom: `${scrollPaddingBottom}px`,
            }),
        }}
      >
        <table
          aria-label={ariaLabel}
          className={cn(
            'table-fixed border-collapse text-[12px]',
            !fit && 'w-full',
          )}
          style={{
            ...(fitWidth !== undefined && { width: `${fitWidth}px` }),
            ...(minWidth !== undefined && { minWidth: `${minWidth}px` }),
          }}
        >
          <thead
            className={cn(
              // 붙어 있는 동안 아래 행이 비치지 않게 불투명 바탕, 구분선은 행 테두리 대신 그림자로(테두리는 같이 안 붙는다)
              scrolls &&
                'sticky top-0 z-[1] bg-[var(--color-bg-surface)] shadow-[0_1px_0_var(--color-border-default)]',
            )}
          >
            <tr
              className={cn(
                'border-b border-[var(--color-border-default)] text-[11px] text-[var(--color-text-tertiary)]',
                HEADER_TONE_CLASS[headerTone],
              )}
            >
              {selection && (
                <th
                  scope="col"
                  className="px-2 py-1"
                  style={{ width: `${SELECT_WIDTH}px` }}
                >
                  <Checkbox
                    size="sm"
                    checked={allState}
                    onCheckedChange={toggleAll}
                    disabled={selectableKeys.length === 0}
                    aria-label="모두 선택"
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={widthStyle(column.width)}
                  className={cn(
                    'px-2 py-1 font-normal',
                    ALIGN_CLASS[
                      column.align ?? (column.numeric ? 'right' : 'left')
                    ],
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
              {rowAction && (
                <th
                  scope="col"
                  className="px-2 py-1"
                  style={{ width: `${rowActionWidth}px` }}
                >
                  <span className="sr-only">동작</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {clipped.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount}
                  className="px-2 py-3 text-center text-[var(--color-text-tertiary)]"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              clipped.map((row, index) => {
                const key = keys[index];
                const active = activeRowKey === key;
                const tone = rowTone?.(row);
                const selectable = selection?.isSelectable?.(row) ?? true;
                return (
                  <tr
                    key={key}
                    aria-selected={
                      selection ? selection.selected.includes(key) : undefined
                    }
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    className={cn(
                      'group/row border-b border-[var(--color-border-default)] last:border-b-0',
                      onRowClick && 'cursor-pointer outline-none',
                      // 색 없는 행만 마우스 · 초점 배경 — 상태색은 덮지 않는다
                      onRowClick &&
                        !tone &&
                        !active &&
                        'hover:bg-[var(--color-bg-subtle)] focus-visible:bg-[var(--color-bg-subtle)]',
                      tone && ROW_TONE_CLASS[tone],
                      onRowClick &&
                        tone &&
                        'focus-visible:shadow-[inset_2px_0_0_var(--color-border-strong)]',
                      active && 'bg-[var(--color-bg-accent-subtle)]',
                    )}
                  >
                    {selection && (
                      <td
                        className="px-2 py-1.5"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Checkbox
                          size="sm"
                          checked={selection.selected.includes(key)}
                          onCheckedChange={(checked) =>
                            toggle(key, checked === true)
                          }
                          disabled={!selectable}
                          aria-label="행 선택"
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        title={column.title?.(row)}
                        className={cn(
                          'truncate px-2 py-1.5',
                          tone !== 'muted' &&
                            'text-[var(--color-text-primary)]',
                          ALIGN_CLASS[
                            column.align ?? (column.numeric ? 'right' : 'left')
                          ],
                          column.numeric && 'tabular-nums',
                          column.className,
                        )}
                      >
                        {column.render(row, index)}
                      </td>
                    ))}
                    {rowAction && (
                      <td
                        className={cn(
                          'px-2 py-1 text-right whitespace-nowrap',
                          rowActionReveal === 'hover' &&
                            !active &&
                            'opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100 [@media(hover:none)]:opacity-100',
                        )}
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        {rowAction(row)}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {(hiddenCount > 0 || expanded || remoteMore > 0) && (
        <div className="flex justify-center border-t border-[var(--color-border-default)] pt-1">
          {hiddenCount > 0 ? (
            <MoreButton onClick={() => setExpanded(true)}>
              {hiddenCount}건 더 보기
            </MoreButton>
          ) : remoteMore > 0 ? (
            <MoreButton onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? '불러오는 중…' : `${remoteMore}건 더 보기`}
            </MoreButton>
          ) : (
            <MoreButton onClick={() => setExpanded(false)}>접기</MoreButton>
          )}
        </div>
      )}
    </div>
  );
}

function MoreButton({
  onClick,
  disabled,
  children,
}: {
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      size="xs"
      variant="ghost"
      onClick={onClick}
      disabled={disabled}
      className="text-[var(--color-text-secondary)]"
    >
      {children}
    </Button>
  );
}
