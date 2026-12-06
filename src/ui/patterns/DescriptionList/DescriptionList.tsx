'use client';

import type { ComponentProps, CSSProperties, ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type DescriptionListColumns = 1 | 2 | 3;

export type DescriptionListProps = Omit<ComponentProps<'dl'>, 'children'> & {
  /** 한 행에 놓일 라벨|값 **쌍**의 개수(기본 2). 좁은 화면(<768px)에서는 1열로 쌓인다 */
  columns?: DescriptionListColumns;
  /** 라벨 칸 너비(px, 기본 128) */
  labelWidth?: number;
  /**
   * 바깥 테두리·모서리 없이 격자만 그린다. 이미 테두리가 있는 박스(헤더 띠가 붙은 카드 등) 안에
   * 넣을 때 쓴다 — 그 박스가 `overflow-hidden` 이어야 마지막 행·열의 테두리가 잘린다.
   */
  bare?: boolean;
  children: ReactNode;
};

// Tailwind 는 클래스를 소스에서 문자열 그대로 찾으므로 쌍의 개수별 템플릿을 리터럴로 적는다.
// 라벨 너비는 CSS 변수(--dl-label)로 받아 임의의 값을 쓸 수 있다. 좁은 화면은 1열.
const COLUMNS_CLASS: Record<DescriptionListColumns, string> = {
  1: 'grid-cols-[var(--dl-label)_minmax(0,1fr)]',
  2: 'grid-cols-1 md:grid-cols-[var(--dl-label)_minmax(0,1fr)_var(--dl-label)_minmax(0,1fr)]',
  3: 'grid-cols-1 md:grid-cols-[var(--dl-label)_minmax(0,1fr)_var(--dl-label)_minmax(0,1fr)_var(--dl-label)_minmax(0,1fr)]',
};

/**
 * "라벨 | 값" 격자. 회색 라벨 칸 + 값 칸을 한 쌍(`DescriptionItem`)으로 적고 격자선은 컨테이너가
 * 그린다 — 칸마다 선을 붙이고 마지막 행·열에서 빼던 작업이 없다(칸 병합·홀수 칸도 그대로).
 *
 * 격자선 방식: 모든 칸에 오른쪽·아래 테두리를 주고 격자를 1px 키워, 바깥 박스(`overflow-hidden`)가
 * 마지막 행·열의 테두리를 잘라낸다. 시맨틱은 `<dl>`/`<dt>`/`<dd>`다.
 */
export function DescriptionList({
  columns = 2,
  labelWidth = 128,
  bare = false,
  className,
  style,
  children,
  ...props
}: DescriptionListProps) {
  const grid = (
    <dl
      className={cn(
        'm-0 -mr-px -mb-px grid',
        COLUMNS_CLASS[columns],
        bare && className,
      )}
      style={{ '--dl-label': `${labelWidth}px`, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </dl>
  );

  if (bare) {
    return grid;
  }

  return (
    <div
      className={cn(
        'overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-strong)]',
        className,
      )}
    >
      {grid}
    </div>
  );
}

// 값 칸이 라벨 다음 칸부터 몇 쌍 폭을 차지할지(한 행 전체를 쓰는 칸). 좁은 화면(1열)에서는 1칸.
const VALUE_SPAN_CLASS: Record<1 | 2 | 3, string> = {
  1: '',
  2: 'md:col-span-3',
  3: 'md:col-span-5',
};

export type DescriptionItemProps = {
  /** 라벨 칸 내용(`<dt>`) */
  label: ReactNode;
  /** 라벨 옆에 빨간 * 를 붙인다 */
  required?: boolean;
  /** 값 칸이 차지할 쌍의 수(기본 1). 한 줄을 다 쓰는 칸은 `columns` 와 같은 값 */
  span?: 1 | 2 | 3;
  /** 값 칸이 입력 컨트롤을 담는 칸(좁은 패딩) */
  field?: boolean;
  /** 라벨 글자를 위쪽 정렬(여러 줄 값) */
  labelTop?: boolean;
  /** 값 칸에 덧붙일 className */
  className?: string;
  /** 라벨 칸에 덧붙일 className */
  labelClassName?: string;
  /** 라벨 칸에 전달할 속성(클릭 가능한 라벨의 onClick·title 등) */
  labelProps?: Omit<ComponentProps<'dt'>, 'className' | 'children'>;
  /** 값 칸에 전달할 속성(툴팁 `title` 등) */
  valueProps?: Omit<ComponentProps<'dd'>, 'className' | 'children'>;
  /** 값 칸 내용(`<dd>`) */
  children: ReactNode;
};

/** `DescriptionList` 의 한 쌍. 라벨 칸과 값 칸이 바(격자)의 두 칸이 되도록 `display: contents` 로 묶는다. */
export function DescriptionItem({
  label,
  required = false,
  span = 1,
  field = false,
  labelTop = false,
  className,
  labelClassName,
  labelProps,
  valueProps,
  children,
}: DescriptionItemProps) {
  return (
    <div className="contents">
      <dt
        {...labelProps}
        className={cn(
          'm-0 flex border-r border-b border-[var(--color-border-default)] bg-[var(--color-bg-muted)] px-2.5 py-[7px] text-[length:var(--text-caption)] font-semibold text-[var(--color-text-secondary)]',
          labelTop ? 'items-start' : 'items-center',
          labelClassName,
        )}
      >
        {label}
        {required && (
          <span className="ml-0.5 text-[var(--color-text-error)]" aria-hidden>
            *
          </span>
        )}
      </dt>
      <dd
        {...valueProps}
        className={cn(
          'm-0 border-r border-b border-[var(--color-border-default)]',
          field
            ? 'min-w-0 px-1.5 py-1'
            : 'flex items-center px-2.5 py-[7px] text-[length:var(--text-body-sm)] text-[var(--color-text-primary)]',
          VALUE_SPAN_CLASS[span],
          className,
        )}
      >
        {children}
      </dd>
    </div>
  );
}
