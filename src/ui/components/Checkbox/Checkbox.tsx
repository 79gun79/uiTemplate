'use client';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, Minus } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

/** tone이 있을 때 체크 면·테두리·포커스 링을 tone 변수로 바꾸는 클래스 */
const CHECKBOX_TONE_CLASS =
  'data-[state=checked]:border-[var(--tone-solid)] data-[state=checked]:bg-[var(--tone-solid)] data-[state=indeterminate]:border-[var(--tone-solid)] data-[state=indeterminate]:bg-[var(--tone-solid)] focus-visible:ring-[var(--tone-solid)]';

export const checkboxVariants = cva(
  [
    'peer group/checkbox flex shrink-0 items-center justify-center border transition-colors outline-none',
    'border-[var(--color-border-control)] bg-[var(--color-bg-surface)]',
    'data-[state=checked]:border-[var(--color-bg-accent)] data-[state=checked]:bg-[var(--color-bg-accent)] data-[state=checked]:text-[var(--color-text-on-solid)]',
    'data-[state=indeterminate]:border-[var(--color-bg-accent)] data-[state=indeterminate]:bg-[var(--color-bg-accent)] data-[state=indeterminate]:text-[var(--color-text-on-solid)]',
    'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)]',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'size-4 rounded-[var(--radius-sm)]',
        md: 'size-6 rounded-[var(--radius-md)]',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

/** 체크 아이콘도 박스 크기에 맞춰 같이 줄여야 비율이 어색해지지 않는다. */
const CHECK_ICON_SIZE = {
  sm: 'size-3',
  md: 'size-4',
} as const satisfies Record<NonNullable<CheckboxProps['size']>, string>;

export type CheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root> &
  VariantProps<typeof checkboxVariants> & {
    /**
     * 체크 색(면·테두리)과 포커스 링을 구분용 tone으로 바꾼다. 생략하면 기본 강조색(bg-accent).
     * Switch·Badge의 `tone`과 같은 이름을 쓰면 색이 맞는다. 체크 안 된 모양·체크 아이콘(흰색)은 그대로.
     */
    tone?: Tone;
  };

export function Checkbox({ className, size, tone, ...props }: CheckboxProps) {
  const resolvedSize = size ?? 'md';

  return (
    <CheckboxPrimitive.Root
      // cn()이 tailwind-merge라 뒤의 tone 클래스가 기본 체크 색·링을 덮는다
      className={cn(
        checkboxVariants({ size: resolvedSize }),
        tone && [TONE_VARS_CLASS[tone], CHECKBOX_TONE_CLASS],
        className,
      )}
      {...props}
    >
      {/* 일부만 선택된 상태(indeterminate)는 체크와 구분되도록 가로줄로 그린다 */}
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        <Check
          className={cn(
            CHECK_ICON_SIZE[resolvedSize],
            'group-data-[state=indeterminate]/checkbox:hidden',
          )}
          strokeWidth={3}
        />
        <Minus
          className={cn(
            CHECK_ICON_SIZE[resolvedSize],
            'hidden group-data-[state=indeterminate]/checkbox:block',
          )}
          strokeWidth={3}
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
