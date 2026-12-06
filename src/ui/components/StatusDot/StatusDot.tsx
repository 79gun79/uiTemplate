import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

export const statusDotVariants = cva('inline-block shrink-0', {
  variants: {
    variant: {
      neutral: 'bg-[var(--color-text-tertiary)]',
      accent: 'bg-[var(--color-bg-accent)]',
      success: 'bg-[var(--color-bg-success)]',
      warning: 'bg-[var(--color-bg-warning)]',
      error: 'bg-[var(--color-bg-error)]',
    },
    shape: {
      circle: 'rounded-full',
      square: 'rounded-[2px]',
    },
    size: {
      sm: 'size-1.5',
      md: 'size-2',
      lg: 'size-2.5',
    },
  },
  defaultVariants: {
    variant: 'neutral',
    shape: 'circle',
    size: 'md',
  },
});

export type StatusDotProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof statusDotVariants> & {
    /**
     * 점 색을 구분용 tone으로 바꾼다(variant보다 우선). 상태가 아니라 갈래(세트·클래스·부서)를
     * 색으로 나눌 때 쓴다. Badge·Switch의 `tone`과 같은 이름을 쓰면 색이 맞는다.
     */
    tone?: Tone;
  };

export function StatusDot({
  className,
  variant,
  shape,
  size,
  tone,
  ...props
}: StatusDotProps) {
  return (
    <span
      className={cn(
        statusDotVariants({ variant, shape, size }),
        tone && [TONE_VARS_CLASS[tone], 'bg-[var(--tone-solid)]'],
        className,
      )}
      {...props}
    />
  );
}
