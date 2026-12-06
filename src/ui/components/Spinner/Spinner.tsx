'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

export const spinnerVariants = cva('animate-spin', {
  variants: {
    size: {
      sm: 'size-4',
      md: 'size-6',
      lg: 'size-8',
      xl: 'size-10',
    },
    variant: {
      default: 'text-[var(--color-text-disabled)]',
      primary: 'text-[var(--color-accent-muted)]',
      white: 'text-[var(--color-text-on-solid)]',
      current: 'text-current',
    },
  },
  defaultVariants: {
    size: 'md',
    variant: 'default',
  },
});

export type SpinnerProps = Omit<ComponentProps<typeof LoaderCircle>, 'size'> &
  VariantProps<typeof spinnerVariants> & {
    /** 색을 구분용 tone으로 바꾼다(variant보다 우선). */
    tone?: Tone;
  };

export function Spinner({
  className,
  size,
  variant,
  tone,
  ...props
}: SpinnerProps) {
  return (
    <LoaderCircle
      role="status"
      aria-label="Loading"
      className={cn(
        spinnerVariants({ size, variant }),
        tone && [TONE_VARS_CLASS[tone], 'text-[var(--tone-solid)]'],
        className,
      )}
      {...props}
    />
  );
}
