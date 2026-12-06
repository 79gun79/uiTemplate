'use client';

import * as SliderPrimitive from '@radix-ui/react-slider';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';
import { type Tone, TONE_VARS_CLASS } from '../shared';

const thumbVariants = cva(
  'block shrink-0 rounded-full border-2 border-[var(--color-bg-accent)] bg-[var(--color-bg-surface)] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:ring-offset-2',
  {
    variants: {
      thumbSize: {
        sm: 'size-3',
        md: 'size-4',
        lg: 'size-5',
      },
    },
    defaultVariants: {
      thumbSize: 'md',
    },
  },
);

/** tone이 있을 때 채운 막대·손잡이 테두리·포커스 링을 tone 변수로 바꾸는 클래스 */
const RANGE_TONE_CLASS = 'bg-[var(--tone-solid)]';
const THUMB_TONE_CLASS =
  'border-[var(--tone-solid)] focus-visible:ring-[var(--tone-solid)]';

export type SliderProps = ComponentProps<typeof SliderPrimitive.Root> &
  VariantProps<typeof thumbVariants> & {
    /** 채운 막대·손잡이 테두리·포커스 링을 구분용 tone으로 바꾼다. 생략하면 기본 강조색(bg-accent). */
    tone?: Tone;
  };

export function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbSize,
  tone,
  ...props
}: SliderProps) {
  const thumbValues = value ?? defaultValue ?? [min];

  return (
    <SliderPrimitive.Root
      className={cn(
        'relative flex w-full touch-none items-center select-none',
        'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        // 변수는 바깥 Root에 걸고, 막대·손잡이는 아래에서 그 변수를 쓴다
        tone && TONE_VARS_CLASS[tone],
        className,
      )}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow rounded-full bg-[var(--color-bg-muted)]">
        <SliderPrimitive.Range
          className={cn(
            'absolute h-full rounded-full bg-[var(--color-bg-accent)]',
            tone && RANGE_TONE_CLASS,
          )}
        />
      </SliderPrimitive.Track>
      {thumbValues.map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          className={cn(thumbVariants({ thumbSize }), tone && THUMB_TONE_CLASS)}
        />
      ))}
    </SliderPrimitive.Root>
  );
}
