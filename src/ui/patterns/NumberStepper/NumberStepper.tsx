'use client';

import { Minus, Plus } from 'lucide-react';
import type { ComponentProps, KeyboardEvent } from 'react';

import { Button } from '../../components/Button/Button';
import { DEFAULT_FIELD_SIZE, type FieldSize } from '../../components/fieldSize';
import { cn } from '../../utils/cn';
import {
  normalizeOnBlur,
  parseNumberText,
  sanitizeNumberText,
  stepFrom,
} from './stepValue';

/** 높이 · 모서리 · 글자 — Input 과 같은 단계(xs 28 / sm 32 / md 40 / lg 48px), 버튼은 정사각형 */
const SIZE_CLASS: Record<
  FieldSize,
  { box: string; button: string; icon: string }
> = {
  xs: {
    box: 'h-7 rounded-[var(--radius-sm)] text-[length:var(--text-input-dense)]',
    button: 'w-7',
    icon: 'size-3.5',
  },
  sm: {
    box: 'h-8 rounded-[var(--radius-md)] text-[length:var(--text-input-dense)]',
    button: 'w-8',
    icon: 'size-3.5',
  },
  md: {
    box: 'h-10 rounded-[var(--radius-lg)] text-[length:var(--text-input)]',
    button: 'w-10',
    icon: 'size-4',
  },
  lg: {
    box: 'h-12 rounded-[var(--radius-lg)] text-[length:var(--text-input)]',
    button: 'w-12',
    icon: 'size-4',
  },
};

export type NumberStepperProps = Omit<
  ComponentProps<'input'>,
  | 'size'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'type'
  | 'min'
  | 'max'
  | 'step'
> & {
  /** 값(숫자 글자). 입력 중 빈칸 · '1.' 을 허용하려고 문자열이다 */
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  /** −/+ · ↑/↓ 한 번에 바뀌는 양. 기본 1 */
  step?: number;
  /** 소수 자릿수. 기본 0(정수만) — 2 면 0.01 단위까지 칠 수 있다(버튼은 step 단위) */
  decimals?: number;
  /** 높이 단계. 기본 `lg` */
  size?: FieldSize;
  /** 숫자 오른쪽에 붙는 단위(예: 「대」) */
  suffix?: string;
  /** 바깥 틀 className(너비 등). 입력칸에는 `inputClassName` */
  className?: string;
  inputClassName?: string;
};

/**
 * [−][ 숫자 ][+] 한 칸 숫자 입력. 기본은 정수만, `decimals` 를 주면 그 자릿수까지 소수(숫자 외 글자는 지움).
 *  - −/+ 버튼 · ↑/↓ 키로 `step` 만큼, `min`/`max` 에 닿으면 그쪽 버튼이 꺼진다.
 *  - 직접 칠 때는 자르지 않고, 칸을 떠날 때(blur) 범위로 맞춘다. 빈칸은 빈칸 그대로(필수 검증은 폼 몫).
 */
export function NumberStepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  decimals = 0,
  size = DEFAULT_FIELD_SIZE,
  suffix,
  disabled,
  className,
  inputClassName,
  onBlur,
  onKeyDown,
  ...inputProps
}: NumberStepperProps) {
  const range = { min, max };
  const current = parseNumberText(value);
  const sizeClass = SIZE_CLASS[size];
  const atMin = min !== undefined && current !== undefined && current <= min;
  const atMax = max !== undefined && current !== undefined && current >= max;

  const stepBy = (direction: 1 | -1) =>
    onChange(stepFrom(value, direction, step, range, decimals));

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowUp' && !atMax) {
      event.preventDefault();
      stepBy(1);
    } else if (event.key === 'ArrowDown' && !atMin) {
      event.preventDefault();
      stepBy(-1);
    }
  };

  const stepButtonClass = cn(
    'h-full shrink-0 rounded-none px-0 text-[var(--color-text-secondary)]',
    sizeClass.button,
  );

  return (
    <div
      className={cn(
        'inline-flex w-40 min-w-0 items-stretch overflow-hidden border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] transition-colors',
        'focus-within:ring-2 focus-within:ring-[var(--color-border-accent)] focus-within:ring-offset-1',
        'has-[input[aria-invalid=true]]:border-[var(--color-border-error)]',
        disabled &&
          'cursor-not-allowed border-[var(--color-border-default)] bg-[var(--color-bg-muted)]',
        sizeClass.box,
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="xs"
        tabIndex={-1}
        aria-label="줄이기"
        className={cn(
          stepButtonClass,
          'border-r border-[var(--color-border-default)]',
        )}
        disabled={disabled || atMin}
        onClick={() => stepBy(-1)}
      >
        <Minus className={sizeClass.icon} />
      </Button>
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 px-1">
        <input
          {...inputProps}
          type="text"
          inputMode={decimals > 0 ? 'decimal' : 'numeric'}
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(
              sanitizeNumberText(event.target.value, (min ?? 0) < 0, decimals),
            )
          }
          onBlur={(event) => {
            const normalized = normalizeOnBlur(value, range, decimals);
            if (normalized !== value) onChange(normalized);
            onBlur?.(event);
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-full min-w-0 bg-transparent text-center text-[var(--color-text-primary)] tabular-nums outline-none',
            'placeholder:text-[var(--color-text-tertiary)] disabled:cursor-not-allowed disabled:text-[var(--color-text-disabled)]',
            suffix && 'text-right',
            inputClassName,
          )}
        />
        {suffix ? (
          <span className="shrink-0 pr-1 text-[var(--color-text-secondary)]">
            {suffix}
          </span>
        ) : null}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        tabIndex={-1}
        aria-label="늘리기"
        className={cn(
          stepButtonClass,
          'border-l border-[var(--color-border-default)]',
        )}
        disabled={disabled || atMax}
        onClick={() => stepBy(1)}
      >
        <Plus className={sizeClass.icon} />
      </Button>
    </div>
  );
}
