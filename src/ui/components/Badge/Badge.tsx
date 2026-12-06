'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_CLASS } from '../shared';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full border border-transparent font-medium whitespace-nowrap',
  {
    variants: {
      /**
       * - md(기본): 기존 크기 그대로. 높이 22px(12px 글자 + 16px 줄높이).
       * - sm: dense 표·목록용. 높이 18px. DataGrid dense 셀(h-7, 11px 글자)에
       *   맞춰 글자는 11px, 줄높이는 16px로 고정한다(`/4`). 줄높이를 같은
       *   클래스에 묶어 두어야 부모 leading 을 물려받아 높이가 흔들리지 않는다.
       */
      size: {
        sm: 'gap-1 px-1.5 py-0 text-[11px]/4',
        md: 'gap-1.5 px-2.5 py-0.5 text-xs',
      },
      variant: {
        primary:
          'bg-[var(--color-accent-muted)] text-[var(--color-text-on-solid)]',
        /**
         * 갈래 구분용. `tone`을 주지 않으면 중성(회색)이고, `tone="green"`처럼
         * 주면 해당 색상으로 바뀐다.
         */
        secondary:
          'bg-[var(--color-bg-muted)] text-[var(--color-text-primary)]',
        destructive:
          'bg-[var(--color-bg-error)] text-[var(--color-text-on-solid)]',
        outline:
          'border-[var(--color-border-strong)] bg-transparent text-[var(--color-text-primary)]',
        success:
          'bg-[var(--color-bg-success-subtle)] text-[var(--color-text-success-strong)]',
        warning:
          'bg-[var(--color-bg-warning-subtle)] text-[var(--color-text-warning-strong)]',
        error:
          'bg-[var(--color-bg-error-subtle)] text-[var(--color-text-error-strong)]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

const DOT_VARIANTS = new Set(['success', 'warning', 'error']);

// 점(dot)도 글자 크기 비율에 맞춰 줄인다. (md 6px / sm 4px)
const DOT_SIZE_CLASS = {
  sm: 'size-1',
  md: 'size-1.5',
} as const;

export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants> & {
    /**
     * `variant="secondary"`일 때만 적용되는 구분용 색. 상태색(success 등)은
     * 의미가 고정이라 tone으로 덮지 않는다.
     */
    tone?: Tone;
  };

export function Badge({
  className,
  variant,
  size,
  tone,
  children,
  ...props
}: BadgeProps) {
  const showDot = DOT_VARIANTS.has(variant ?? 'primary');
  // cn()이 tailwind-merge를 쓰므로 뒤에 오는 tone 클래스가 variant의 bg/text를
  // 덮는다. secondary가 아닐 때 tone을 무시하는 건 의미 축과 구분 축을 섞지
  // 않기 위해서다.
  const toneClass =
    variant === 'secondary' && tone ? TONE_CLASS[tone] : undefined;

  return (
    <span
      className={cn(badgeVariants({ variant, size }), toneClass, className)}
      {...props}
    >
      {showDot && (
        <span
          className={cn(
            DOT_SIZE_CLASS[size ?? 'md'],
            'shrink-0 rounded-full bg-current',
          )}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
