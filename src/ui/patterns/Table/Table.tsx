'use client';

import type { ComponentProps, CSSProperties } from 'react';
import { createContext, useContext } from 'react';

import { cn } from '../../utils/cn';

/**
 * 행 밀도. 본문 행 높이 기준 compact 32px · standard 40px(DataGrid와 같은 값) ·
 * comfortable 약 52px(기존 기본값). 데이터가 많은 표는 compact/standard로 화면을 덜 차지한다.
 */
export type TableDensity = 'compact' | 'standard' | 'comfortable';

const TABLE_TEXT_CLASS: Record<TableDensity, string> = {
  compact: 'text-xs',
  standard: 'text-sm',
  comfortable: 'text-sm',
};

const HEAD_DENSITY_CLASS: Record<TableDensity, string> = {
  compact: 'h-8 px-2.5',
  standard: 'h-10 px-3',
  comfortable: 'h-12 px-4',
};

const CELL_DENSITY_CLASS: Record<TableDensity, string> = {
  compact: 'px-2.5 py-2',
  standard: 'px-3 py-2.5',
  comfortable: 'p-4',
};

// Table에 준 밀도를 셀·헤더가 따로 prop 없이 따르게 한다
const TableDensityContext = createContext<TableDensity>('comfortable');

export type TableProps = ComponentProps<'table'> & {
  /** 행 밀도 (기본 comfortable — 기존 높이). */
  density?: TableDensity;
  /**
   * 표 영역의 최대 높이. 주면 표 안에서 세로 스크롤되고 헤더가 위에 고정된다.
   * 생략하면 높이 제한 없이 페이지가 스크롤된다(기존 동작).
   */
  maxHeight?: CSSProperties['maxHeight'];
};

// 헤더 고정 — 표가 border-collapse라 행(tr)의 아래 테두리는 고정된 셀을 따라오지 않는다.
// 그래서 셀 자체에 배경과 안쪽 아래 선(inset shadow)을 줘 스크롤해도 헤더 밑선이 남게 한다.
const STICKY_HEADER_CLASS =
  '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-10 [&_thead_th]:bg-[var(--color-bg-surface)] [&_thead_th]:shadow-[inset_0_-1px_0_var(--color-border-default)]';

/**
 * 좁은 화면에서 컬럼이 넘칠 때 가로 스크롤로 대응한다 (반응형 컬럼 숨김/카드
 * 전환은 데이터에 종속적이라 이 프리미티브의 책임 밖). 스크롤 wrapper에
 * tabIndex를 줘서 마우스 없이도(키보드) 넘친 컬럼에 접근할 수 있게 한다.
 * `scrollbar-thin`(scrollbar.css)으로 브라우저 기본 스크롤바 대신 얇은
 * 스크롤바를 쓴다 — OrgTreeView 등 다른 가로 스크롤 영역과 같은 기본값.
 */
export function Table({
  className,
  density = 'comfortable',
  maxHeight,
  ...props
}: TableProps) {
  const scrollsVertically = maxHeight !== undefined;
  return (
    <TableDensityContext.Provider value={density}>
      <div
        tabIndex={0}
        style={scrollsVertically ? { maxHeight } : undefined}
        className={cn(
          'scrollbar-thin relative w-full overflow-x-auto focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none',
          scrollsVertically && 'overflow-y-auto',
        )}
      >
        <table
          data-density={density}
          className={cn(
            'w-full caption-bottom',
            TABLE_TEXT_CLASS[density],
            scrollsVertically && STICKY_HEADER_CLASS,
            className,
          )}
          {...props}
        />
      </div>
    </TableDensityContext.Provider>
  );
}

export type TableHeaderProps = ComponentProps<'thead'>;

export function TableHeader({ className, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn(
        '[&_tr]:border-b [&_tr]:border-[var(--color-border-default)]',
        className,
      )}
      {...props}
    />
  );
}

export type TableBodyProps = ComponentProps<'tbody'>;

export function TableBody({ className, ...props }: TableBodyProps) {
  return (
    <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />
  );
}

export type TableFooterProps = ComponentProps<'tfoot'>;

export function TableFooter({ className, ...props }: TableFooterProps) {
  return (
    <tfoot
      className={cn(
        'border-t border-[var(--color-border-default)] bg-[var(--color-bg-muted)] font-medium text-[var(--color-text-primary)]',
        className,
      )}
      {...props}
    />
  );
}

export type TableRowProps = ComponentProps<'tr'>;

/**
 * ref를 그대로 전달한다(React 19라 forwardRef 없이 prop으로 받는다) — 드래그
 * 정렬(dnd-kit의 `useSortable` 등)처럼 실제 `<tr>` DOM 노드가 필요한 곳에서
 * 이 컴포넌트를 그대로 감쌀 수 있게 하기 위해서다.
 */
export function TableRow({ className, ref, ...props }: TableRowProps) {
  return (
    <tr
      ref={ref}
      className={cn(
        'border-b border-[var(--color-border-default)] transition-colors',
        'hover:bg-[var(--color-bg-subtle)]',
        'data-[state=selected]:bg-[var(--color-bg-muted)]',
        className,
      )}
      {...props}
    />
  );
}

export type TableHeadProps = ComponentProps<'th'>;

/** 열 헤더가 압도적으로 흔해 scope="col"을 기본값으로 두고, 행 헤더는 scope="row"로 override한다. */
export function TableHead({
  className,
  scope = 'col',
  ...props
}: TableHeadProps) {
  const density = useContext(TableDensityContext);
  return (
    <th
      scope={scope}
      className={cn(
        HEAD_DENSITY_CLASS[density],
        'text-left align-middle font-medium text-[var(--color-text-secondary)]',
        '[&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

export type TableCellProps = ComponentProps<'td'>;

export function TableCell({ className, ...props }: TableCellProps) {
  const density = useContext(TableDensityContext);
  return (
    <td
      className={cn(
        CELL_DENSITY_CLASS[density],
        'align-middle text-[var(--color-text-primary)]',
        '[&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

export type TableCaptionProps = ComponentProps<'caption'>;

export function TableCaption({ className, ...props }: TableCaptionProps) {
  return (
    <caption
      className={cn(
        'mt-4 text-sm text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    />
  );
}
