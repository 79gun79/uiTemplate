'use client';

import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import {
  DEFAULT_FIELD_SIZE,
  FIELD_TEXTAREA_CLASS,
  type FieldSize,
} from '../fieldSize';

export type TextareaProps = ComponentProps<'textarea'> & {
  /** 최소 높이·패딩 단계: xs / sm / md / lg. 기본 `lg` */
  size?: FieldSize;
};

export function Textarea({
  className,
  size = DEFAULT_FIELD_SIZE,
  ...props
}: TextareaProps) {
  return (
    <textarea
      className={cn(
        'flex w-full border',
        FIELD_TEXTAREA_CLASS[size],
        'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
        'placeholder:text-[var(--color-text-tertiary)]',
        'resize-y transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--color-text-disabled)]',
        'aria-invalid:border-[var(--color-border-error)] aria-invalid:focus-visible:ring-[var(--color-border-error)]',
        className,
      )}
      {...props}
    />
  );
}
