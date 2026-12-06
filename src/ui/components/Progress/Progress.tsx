'use client';

import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

export const progressIndicatorVariants = cva(
  'h-full w-full flex-1 transition-transform',
  {
    variants: {
      variant: {
        success: 'bg-[var(--color-bg-success)]',
        accent: 'bg-[var(--color-bg-accent)]',
        warning: 'bg-[var(--color-bg-warning)]',
      },
    },
    defaultVariants: {
      variant: 'success',
    },
  },
);

export type ProgressProps = ComponentProps<typeof ProgressPrimitive.Root> &
  VariantProps<typeof progressIndicatorVariants> & {
    /**
     * 채운 막대를 구분용 tone으로 바꾼다(variant보다 우선). 상태(성공·경고)가 아니라
     * 갈래(세트·단계)를 색으로 나눌 때 쓴다.
     */
    tone?: Tone;
  };

export function Progress({
  className,
  value,
  variant,
  tone,
  ...props
}: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-[var(--color-border-default)]',
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          progressIndicatorVariants({ variant }),
          tone && [TONE_VARS_CLASS[tone], 'bg-[var(--tone-solid)]'],
        )}
        style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
