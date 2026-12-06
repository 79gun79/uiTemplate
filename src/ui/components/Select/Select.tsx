'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
} from 'react';

import { cn } from '../../utils/cn';
import {
  DEFAULT_FIELD_SIZE,
  FIELD_CONTROL_CLASS,
  type FieldSize,
} from '../fieldSize';

/** Radix 는 항목 값으로 빈 문자열을 허용하지 않아, `value=""` 항목은 이 표식 값으로 바꿔 넘긴다 */
const EMPTY_VALUE = '__ui-select-empty__';

/** `Select` 에 준 크기를 트리거·항목이 함께 읽는다(목록은 Portal 이지만 React context 는 이어진다) */
const SelectSizeContext = createContext<FieldSize>(DEFAULT_FIELD_SIZE);

const ITEM_SIZE_CLASS: Record<FieldSize, string> = {
  xs: 'py-1 pr-7 pl-2 text-[length:var(--text-body-sm)]',
  sm: 'py-1.5 pr-8 pl-3 text-[length:var(--text-body-sm)]',
  md: 'py-2 pr-8 pl-4 text-sm',
  lg: 'py-2.5 pr-8 pl-4 text-sm',
};

export type SelectProps = ComponentProps<typeof SelectPrimitive.Root> & {
  /** 트리거·목록 항목의 높이 단계: xs 28 / sm 32 / md 40 / lg 48px. 기본 `lg` */
  size?: FieldSize;
  /**
   * `value=""` 항목("전체"·"선택 안 함" 등)을 실제 선택지로 쓸 때 켠다. 켜면 현재 값 `""` 이
   * 그 항목을 선택한 상태로 보이고, 선택하면 `onValueChange("")` 가 호출된다.
   * 끄면(기본) 현재 값 `""` 은 지금까지처럼 "아직 선택 안 함"(placeholder)이다.
   */
  allowEmptyValue?: boolean;
};

export function Select({
  size = DEFAULT_FIELD_SIZE,
  allowEmptyValue = false,
  value,
  defaultValue,
  onValueChange,
  ...props
}: SelectProps) {
  const toInner = (next: string | undefined) =>
    allowEmptyValue && next === '' ? EMPTY_VALUE : next;

  return (
    <SelectSizeContext.Provider value={size}>
      <SelectPrimitive.Root
        value={toInner(value)}
        defaultValue={toInner(defaultValue)}
        onValueChange={
          onValueChange &&
          ((next) => onValueChange(next === EMPTY_VALUE ? '' : next))
        }
        {...props}
      />
    </SelectSizeContext.Provider>
  );
}
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

export type SelectTriggerProps = ComponentProps<
  typeof SelectPrimitive.Trigger
> & {
  /** 이 트리거만 다른 단계로 쓸 때. 생략하면 `Select` 의 `size` */
  size?: FieldSize;
};

export function SelectTrigger({
  className,
  children,
  size,
  ...props
}: SelectTriggerProps) {
  const contextSize = useContext(SelectSizeContext);

  return (
    <SelectPrimitive.Trigger
      className={cn(
        // text-left: button 기본 가운데 정렬 때문에 긴 값이 잘릴 때(line-clamp) 왼쪽이 비어 보이던 것 막음
        'group flex w-full items-center justify-between gap-2 border text-left',
        FIELD_CONTROL_CLASS[size ?? contextSize],
        'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
        'data-[placeholder]:text-[var(--color-text-tertiary)]',
        'transition-colors outline-none',
        'focus:ring-2 focus:ring-[var(--color-border-accent)] focus:ring-offset-1',
        'data-[state=open]:border-[var(--color-border-accent)]',
        'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--color-text-disabled)]',
        'aria-invalid:border-[var(--color-border-error)] aria-invalid:focus:ring-[var(--color-border-error)]',
        '[&>span]:line-clamp-1',
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="size-4 shrink-0 text-[var(--color-text-tertiary)] transition-transform group-data-[state=open]:rotate-180" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export type SelectContentProps = ComponentProps<typeof SelectPrimitive.Content>;

export function SelectContent({
  className,
  children,
  position = 'popper',
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        className={cn(
          'relative z-[var(--z-popover)] max-h-[var(--radix-select-content-available-height)] min-w-[8rem] overflow-hidden rounded-[var(--radius-lg)] border shadow-lg',
          'border-[var(--color-border-default)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
          position === 'popper' &&
            'w-full min-w-[var(--radix-select-trigger-width)] data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
          className,
        )}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            'p-1',
            position === 'popper' &&
              'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export type SelectLabelProps = ComponentProps<typeof SelectPrimitive.Label>;

export function SelectLabel({ className, ...props }: SelectLabelProps) {
  return (
    <SelectPrimitive.Label
      className={cn(
        'px-4 py-1.5 text-xs text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    />
  );
}

export type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item> & {
  /**
   * 목록에서만 오른쪽에 붙는 보조 정보(예: 개수). ItemText 밖이라 고른 뒤 트리거에는 나오지 않는다.
   */
  trailing?: ReactNode;
};

export function SelectItem({
  className,
  children,
  value,
  trailing,
  ...props
}: SelectItemProps) {
  const size = useContext(SelectSizeContext);

  return (
    <SelectPrimitive.Item
      value={value === '' ? EMPTY_VALUE : value}
      className={cn(
        'relative flex w-full cursor-default items-center rounded-[var(--radius-md)] outline-none select-none',
        ITEM_SIZE_CLASS[size],
        'data-[highlighted]:bg-[var(--color-bg-muted)]',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      {trailing !== undefined && trailing !== null && (
        <span className="ml-auto shrink-0 pl-3 text-[length:var(--text-caption)] text-[var(--color-text-tertiary)] tabular-nums">
          {trailing}
        </span>
      )}
      <span className="absolute right-3 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check
            className="size-4 text-[var(--color-text-success)]"
            strokeWidth={2.5}
          />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

export type SelectSeparatorProps = ComponentProps<
  typeof SelectPrimitive.Separator
>;

export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <SelectPrimitive.Separator
      className={cn(
        '-mx-1 my-1 h-px bg-[var(--color-border-default)]',
        className,
      )}
      {...props}
    />
  );
}

export function SelectScrollUpButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      className={cn(
        'flex cursor-pointer items-center justify-center py-1 text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    >
      <ChevronUp className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  );
}

export function SelectScrollDownButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      className={cn(
        'flex cursor-pointer items-center justify-center py-1 text-[var(--color-text-tertiary)]',
        className,
      )}
      {...props}
    >
      <ChevronDown className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  );
}
