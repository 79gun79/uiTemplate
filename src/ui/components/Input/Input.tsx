'use client';

import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import {
  DEFAULT_FIELD_SIZE,
  FIELD_CONTROL_CLASS,
  type FieldSize,
} from '../fieldSize';

// 네이티브 `size`(글자 수, number)는 쓰지 않고 크기 체계(`xs|sm|md|lg`)로 대체한다
export type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
  /** 높이 단계: xs 28 / sm 32 / md 40 / lg 48px. 기본 `lg` */
  size?: FieldSize;
};

export function Input({
  className,
  type,
  size = DEFAULT_FIELD_SIZE,
  ...props
}: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex w-full min-w-0 border',
        FIELD_CONTROL_CLASS[size],
        'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
        'placeholder:text-[var(--color-text-tertiary)]',
        'transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-1',
        'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--color-text-disabled)]',
        'aria-invalid:border-[var(--color-border-error)] aria-invalid:focus-visible:ring-[var(--color-border-error)]',
        className,
      )}
      {...props}
    />
  );
}
