'use client';

import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

/** tone이 있을 때 켜짐 색·포커스 링을 tone 변수로 바꾸는 클래스 */
const SWITCH_TONE_CLASS =
  'data-[state=checked]:bg-[var(--tone-solid)] focus-visible:ring-[var(--tone-solid)]';

export const switchVariants = cva(
  [
    'inline-flex shrink-0 items-center rounded-full border-2 border-transparent transition-colors outline-none',
    'data-[state=checked]:bg-[var(--color-accent-muted)] data-[state=unchecked]:bg-[var(--color-border-default)]',
    'focus-visible:ring-2 focus-visible:ring-[var(--color-accent-muted)] focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'h-5 w-9',
        md: 'h-7 w-12',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

/** thumb 크기·이동 거리도 트랙 크기에 맞춰 같이 줄여야 비율이 어색해지지 않는다. */
const SWITCH_THUMB_SIZE = {
  sm: 'size-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0',
  md: 'size-6 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0',
} as const satisfies Record<NonNullable<SwitchProps['size']>, string>;

export type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> &
  VariantProps<typeof switchVariants> & {
    /**
     * 켜짐 색(과 포커스 링)을 구분용 tone으로 바꾼다. 생략하면 기본 강조색(accent-muted).
     * 같은 화면의 Badge `tone`과 같은 이름을 쓰면 색이 맞는다. 꺼짐 색·손잡이는 그대로.
     */
    tone?: Tone;
  };

export function Switch({ className, size, tone, ...props }: SwitchProps) {
  const resolvedSize = size ?? 'md';

  return (
    <SwitchPrimitive.Root
      // cn()이 tailwind-merge라 뒤의 tone 클래스가 기본 켜짐색·링을 덮는다
      className={cn(
        switchVariants({ size: resolvedSize }),
        tone && [TONE_VARS_CLASS[tone], SWITCH_TONE_CLASS],
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block rounded-full bg-white shadow-sm transition-transform',
          SWITCH_THUMB_SIZE[resolvedSize],
        )}
      />
    </SwitchPrimitive.Root>
  );
}
