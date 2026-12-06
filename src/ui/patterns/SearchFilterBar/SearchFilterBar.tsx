'use client';

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
} from 'react';

import { Label } from '../../components/Label/Label';
import { cn } from '../../utils/cn';

export type SearchFilterBarVariant = 'card' | 'inline';

/** `SearchFilterBar` 의 variant 를 필드·액션이 읽어 같은 모양으로 맞춘다 */
const SearchFilterBarVariantContext =
  createContext<SearchFilterBarVariant>('card');

export type SearchFilterBarProps = ComponentProps<'div'> & {
  /**
   * `card`(기본): 라벨이 컨트롤 위에 쌓이는 카드형(`rounded-xl p-4`).
   * `inline`: 회색 라벨 칸 + 컨트롤 칸을 가로로 이은 **고밀도 한 줄 박스**(표 위 조회 조건용).
   * 좁은 화면(<768px)에서는 칸이 세로로 쌓인다. 칸 폭을 고정하려면 `md:grid md:grid-cols-[…]` 를 className 으로 준다.
   */
  variant?: SearchFilterBarVariant;
};

/**
 * 검색어/기간/상태/부서 등 필터 필드들을 한 줄에 배치하는 순수 레이아웃
 * 컨테이너 (Card와 동일하게 Context/상태 공유 없음). 어떤 필터 컨트롤을
 * 쓸지는 소비자가 정한다 — Input/Select/Combobox/DateRangePicker 등 이미
 * 있는 컴포넌트를 SearchFilterBarField로 감싸 자유롭게 조합한다.
 */
export function SearchFilterBar({
  variant = 'card',
  className,
  ...props
}: SearchFilterBarProps) {
  return (
    <SearchFilterBarVariantContext.Provider value={variant}>
      <div
        className={cn(
          variant === 'inline'
            ? 'flex flex-col rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] md:flex-row md:items-stretch'
            : 'flex flex-wrap items-end gap-3 rounded-[var(--radius-xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-4',
          className,
        )}
        {...props}
      />
    </SearchFilterBarVariantContext.Provider>
  );
}

export type SearchFilterBarLabelProps = ComponentProps<'label'>;

/**
 * `inline` 변형의 회색 라벨 칸. `htmlFor` 를 주면 `<label>`, 아니면 칸 안의 텍스트로 쓴다.
 * 보통은 `SearchFilterBarField` 가 이 칸과 `SearchFilterBarControl` 을 한 쌍으로 그려 주고,
 * 칸마다 폭·패딩을 따로 줘야 할 때만 직접 조합한다.
 */
export function SearchFilterBarLabel({
  className,
  ...props
}: SearchFilterBarLabelProps) {
  return (
    <label
      className={cn(
        'flex items-center border-b border-b-[var(--color-border-default)] bg-[var(--color-bg-muted)] px-3 py-2 text-[length:var(--text-caption)] font-semibold text-[var(--color-text-secondary)]',
        'md:border-r md:border-b-0 md:border-r-[var(--color-border-default)]',
        className,
      )}
      {...props}
    />
  );
}

export type SearchFilterBarControlProps = ComponentProps<'div'>;

/** `inline` 변형의 컨트롤 칸(오른쪽 구분선 있음). 안에 입력·선택·기간 등을 둔다. */
export function SearchFilterBarControl({
  className,
  ...props
}: SearchFilterBarControlProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 border-b border-b-[var(--color-border-default)] px-2 py-[5px]',
        'md:border-r md:border-b-0 md:border-r-[var(--color-border-default)]',
        className,
      )}
      {...props}
    />
  );
}

export type SearchFilterBarFieldProps = ComponentProps<'div'> & {
  label?: ReactNode;
  htmlFor?: string;
  /** `inline` 변형일 때만: 라벨 칸 / 컨트롤 칸에 합칠 className(폭·패딩 조정) */
  labelClassName?: string;
  controlClassName?: string;
};

/**
 * 필터 컨트롤 하나(라벨 + 컨트롤)를 감싸는 단위. 필드 너비는 내부 컨트롤이
 * 이미 가진 기본 폭(Input의 w-full, Combobox의 min-w-[240px] 등)을 따르므로
 * 여기서 강제하지 않는다 — 필요하면 className으로 개별 조정한다.
 */
export function SearchFilterBarField({
  label,
  htmlFor,
  labelClassName,
  controlClassName,
  className,
  children,
  ...props
}: SearchFilterBarFieldProps) {
  const variant = useContext(SearchFilterBarVariantContext);

  if (variant === 'inline') {
    // 라벨 칸 + 컨트롤 칸을 부모(바)의 flex/grid 칸으로 그대로 올리려고 `contents` 로 감싼다
    return (
      <div className={cn('contents', className)} {...props}>
        {label && (
          <SearchFilterBarLabel htmlFor={htmlFor} className={labelClassName}>
            {label}
          </SearchFilterBarLabel>
        )}
        <SearchFilterBarControl className={controlClassName}>
          {children}
        </SearchFilterBarControl>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)} {...props}>
      {label && <Label htmlFor={htmlFor}>{label}</Label>}
      {children}
    </div>
  );
}

export type SearchFilterBarActionsProps = ComponentProps<'div'>;

/**
 * 검색/초기화 등 액션 버튼을 배치하는 영역. 필드들과 함께 줄바꿈된다.
 * `Dialog`/`Sheet`/`Card`의 Footer와 동일하게, 좁은 화면(`sm` 미만,
 * `<640px`)에서는 버튼이 세로로 쌓이고 `sm` 이상에서는 가로로 정렬된다.
 */
export function SearchFilterBarActions({
  className,
  ...props
}: SearchFilterBarActionsProps) {
  const variant = useContext(SearchFilterBarVariantContext);

  return (
    <div
      className={cn(
        variant === 'inline'
          ? // 마지막 칸: 구분선 없이 버튼을 한 줄로
            'flex items-center gap-[5px] px-2 py-[5px]'
          : 'flex flex-col-reverse gap-2 sm:flex-row sm:items-center',
        className,
      )}
      {...props}
    />
  );
}
