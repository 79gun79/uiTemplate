'use client';

import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { createContext, useContext } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

// 그룹에 준 tone을 항목이 따로 prop 없이 따르게 한다
const RadioGroupToneContext = createContext<Tone | undefined>(undefined);

/** tone이 있을 때 선택 테두리·포커스 링을 tone 변수로 바꾸는 클래스(점은 RADIO_DOT_TONE_CLASS) */
const RADIO_TONE_CLASS =
  'data-[state=checked]:border-[var(--tone-solid)] focus-visible:ring-[var(--tone-solid)]';
const RADIO_DOT_TONE_CLASS = 'bg-[var(--tone-solid)]';

export type RadioGroupProps = ComponentProps<
  typeof RadioGroupPrimitive.Root
> & {
  /**
   * 선택 색(테두리·점)과 포커스 링을 구분용 tone으로 바꾼다. 생략하면 기본 강조색(accent-muted).
   * 모든 항목에 적용되고, 항목에 `tone`을 따로 주면 그 항목만 바뀐다.
   */
  tone?: Tone;
};

export function RadioGroup({ className, tone, ...props }: RadioGroupProps) {
  return (
    <RadioGroupToneContext.Provider value={tone}>
      <RadioGroupPrimitive.Root
        className={cn('flex flex-col gap-3', className)}
        {...props}
      />
    </RadioGroupToneContext.Provider>
  );
}

export const radioGroupItemVariants = cva(
  [
    'peer flex shrink-0 items-center justify-center rounded-full border transition-colors outline-none',
    'border-[var(--color-border-control)] bg-[var(--color-bg-surface)]',
    'data-[state=checked]:border-[var(--color-accent-muted)]',
    'focus-visible:ring-2 focus-visible:ring-[var(--color-accent-muted)] focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:border-[var(--color-border-default)] disabled:bg-[var(--color-bg-muted)]',
  ].join(' '),
  {
    variants: {
      size: {
        sm: 'size-5',
        md: 'size-6',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

/** 안쪽 점도 바깥 크기에 맞춰 같이 줄여야 비율이 어색해지지 않는다. */
const RADIO_DOT_SIZE = {
  sm: 'size-2.5',
  md: 'size-3',
} as const satisfies Record<NonNullable<RadioGroupItemProps['size']>, string>;

export type RadioGroupItemProps = ComponentProps<
  typeof RadioGroupPrimitive.Item
> &
  VariantProps<typeof radioGroupItemVariants> & {
    /** 이 항목만 다른 tone으로. 생략하면 RadioGroup의 tone을 따른다. */
    tone?: Tone;
  };

export function RadioGroupItem({
  className,
  size,
  tone: toneProp,
  ...props
}: RadioGroupItemProps) {
  const resolvedSize = size ?? 'md';
  const groupTone = useContext(RadioGroupToneContext);
  const tone = toneProp ?? groupTone;

  return (
    <RadioGroupPrimitive.Item
      // cn()이 tailwind-merge라 뒤의 tone 클래스가 기본 선택색·링을 덮는다
      className={cn(
        radioGroupItemVariants({ size: resolvedSize }),
        tone && [TONE_VARS_CLASS[tone], RADIO_TONE_CLASS],
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <span
          className={cn(
            RADIO_DOT_SIZE[resolvedSize],
            'rounded-full bg-[var(--color-accent-muted)]',
            // 변수는 바깥 Item에 걸려 있어 점이 그대로 물려받는다
            tone && RADIO_DOT_TONE_CLASS,
          )}
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}
