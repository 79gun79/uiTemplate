'use client';

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, useState } from 'react';

import { cn } from '../../utils/cn';
import {
  isTone,
  type Tone,
  TONE_ON_SOFT_CLASS,
  TONE_VARS_CLASS,
} from '../shared';

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root>;

const toggleGroupRootClassName =
  'inline-flex items-center overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-strong)]';

type SingleToggleGroupProps = Extract<ToggleGroupProps, { type: 'single' }>;
type MultipleToggleGroupProps = Extract<ToggleGroupProps, { type: 'multiple' }>;

/**
 * Radix의 `type="single"`은 기본적으로 이미 선택된 항목을 다시 누르면 빈 값으로
 * 바뀐다(라디오 버튼과 다른 "토글" 동작). 탭 메뉴처럼 항상 하나가 선택된 상태를
 * 유지해야 하는 세그먼트 컨트롤 용도에는 맞지 않아, 그 빈 값 전이를 막는다.
 */
function SingleToggleGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  ...props
}: SingleToggleGroupProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? '',
  );
  const currentValue = isControlled ? value : uncontrolledValue;

  function handleValueChange(next: string) {
    if (!next) return;
    if (!isControlled) setUncontrolledValue(next);
    onValueChange?.(next);
  }

  return (
    <ToggleGroupPrimitive.Root
      className={cn(toggleGroupRootClassName, className)}
      value={currentValue}
      onValueChange={handleValueChange}
      {...props}
    />
  );
}

function MultipleToggleGroup({
  className,
  ...props
}: MultipleToggleGroupProps) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn(toggleGroupRootClassName, className)}
      {...props}
    />
  );
}

export function ToggleGroup(props: ToggleGroupProps) {
  if (props.type === 'multiple') {
    return <MultipleToggleGroup {...props} />;
  }
  return <SingleToggleGroup {...props} />;
}

export const toggleGroupItemVariants = cva(
  [
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap',
    'text-sm font-medium transition-colors',
    'bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)]',
    'hover:bg-[var(--color-bg-muted)]',
    'focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-2 focus-visible:outline-none',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&:not(:first-child)]:border-l [&:not(:first-child)]:border-[var(--color-border-strong)]',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'h-8 px-3',
        md: 'h-10 px-4',
        lg: 'h-12 px-5',
      },
      /**
       * 선택된(on) 상태의 상태색. 기본은 중립 accent, `success`/`warning`/`error`는
       * 상태색(의미 고정, 흰 글자). 항목마다 다르게 줄 수 있어(예: 배치 유형 중
       * "겸직"만 success) Item 쪽에 둔다. 팔레트 16색(`red`~`rose`)은 여기 없고
       * ToggleGroupItem이 `TONE_VARS_CLASS` 변수로 칠한다(아래 참고).
       */
      tone: {
        default:
          'data-[state=on]:bg-[var(--color-bg-accent)] data-[state=on]:text-[var(--color-text-on-solid)] data-[state=on]:hover:bg-[var(--color-bg-accent)]',
        success:
          'data-[state=on]:bg-[var(--color-bg-success)] data-[state=on]:text-[var(--color-text-on-solid)] data-[state=on]:hover:bg-[var(--color-bg-success-hover)]',
        warning:
          'data-[state=on]:bg-[var(--color-bg-warning)] data-[state=on]:text-[var(--color-text-on-solid)] data-[state=on]:hover:bg-[var(--color-bg-warning-hover)]',
        error:
          'data-[state=on]:bg-[var(--color-bg-error)] data-[state=on]:text-[var(--color-text-on-solid)] data-[state=on]:hover:bg-[var(--color-bg-error-hover)]',
      },
    },
    defaultVariants: {
      size: 'md',
      tone: 'default',
    },
  },
);

type ToggleGroupStatusTone = NonNullable<
  VariantProps<typeof toggleGroupItemVariants>['tone']
>;

export type ToggleGroupItemProps = ComponentProps<
  typeof ToggleGroupPrimitive.Item
> &
  Omit<VariantProps<typeof toggleGroupItemVariants>, 'tone'> & {
    /**
     * 선택된(on) 상태의 색.
     * - `default`(기본 강조색)·`success`·`warning`·`error`: 상태색 — 진한 면 + 흰 글자
     * - `red`~`rose`(16색): 의미 없이 갈래만 구분 — 연한 배경 + 색 글자(Toggle·Badge tone과 같은 이름)
     */
    tone?: ToggleGroupStatusTone | Tone;
  };

export function ToggleGroupItem({
  className,
  size,
  tone,
  ...props
}: ToggleGroupItemProps) {
  // 팔레트 16색과 상태색을 가른다(삼항 분기에서 타입이 좁혀진다)
  const paletteTone = isTone(tone) ? tone : undefined;
  const statusTone = isTone(tone) ? undefined : tone;

  return (
    <ToggleGroupPrimitive.Item
      // 팔레트 tone이면 상태색은 기본(default)으로 깔고, 뒤의 tone 클래스가 tailwind-merge로 덮는다
      className={cn(
        toggleGroupItemVariants({
          size,
          tone: statusTone,
        }),
        paletteTone && [TONE_VARS_CLASS[paletteTone], TONE_ON_SOFT_CLASS],
        className,
      )}
      {...props}
    />
  );
}
