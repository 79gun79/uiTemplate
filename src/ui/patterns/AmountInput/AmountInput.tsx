'use client';

import type { ChangeEvent, ComponentProps } from 'react';
import { useLayoutEffect, useRef } from 'react';

import type { FieldSize } from '../../components/fieldSize';
import { Input } from '../../components/Input/Input';
import { cn } from '../../utils/cn';
import {
  amountToText,
  caretAfterFormat,
  digitsOnly,
  formatAmountText,
  textToAmount,
} from './amount';

export type AmountInputProps = Omit<
  ComponentProps<'input'>,
  'size' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'
> & {
  /** 금액(0 이상 정수). 비었으면 undefined */
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  /** 높이 단계. 기본 Input 과 같음(`lg`) */
  size?: FieldSize;
  /** 칸 오른쪽 안쪽에 붙는 단위(예: 「원」) */
  suffix?: string;
  /** 바깥 틀 className(너비 등). 입력칸에는 `inputClassName` */
  className?: string;
  inputClassName?: string;
};

/** suffix 가 차지하는 오른쪽 안쪽 여백(크기 단계별) */
const SUFFIX_PAD: Record<FieldSize, string> = {
  xs: 'pr-5',
  sm: 'pr-7',
  md: 'pr-8',
  lg: 'pr-8',
};
const SUFFIX_RIGHT: Record<FieldSize, string> = {
  xs: 'right-2',
  sm: 'right-2.5',
  md: 'right-3',
  lg: 'right-3',
};

/**
 * 금액 입력칸 — 숫자만 받고 치는 동안 천 단위 쉼표를 넣는다(값은 쉼표 없는 number).
 * 브라우저 숫자 입력(`type="number"`)의 ▲▼ · 휠 변경 · e/./- 입력이 없고, 숫자는 오른쪽 정렬.
 * 쉼표가 생기거나 없어져도 커서는 치던 자리에 남는다.
 */
export function AmountInput({
  value,
  onChange,
  size,
  suffix,
  className,
  inputClassName,
  ...inputProps
}: AmountInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const text = amountToText(value);
  const resolvedSize = size ?? 'lg';

  // 다시 그린 뒤 커서를 옮긴다(값이 바뀌어 React 가 글자를 덮어쓴 다음)
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (pendingCaret.current === null || !input) return;
    input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const formatted = formatAmountText(digitsOnly(raw));
    pendingCaret.current = caretAfterFormat(
      raw,
      event.target.selectionStart ?? raw.length,
      formatted,
    );
    onChange(textToAmount(raw));
  };

  return (
    <span className={cn('relative inline-flex w-full min-w-0', className)}>
      <Input
        {...inputProps}
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        size={resolvedSize}
        value={text}
        onChange={handleChange}
        className={cn(
          'text-right tabular-nums',
          suffix && SUFFIX_PAD[resolvedSize],
          inputClassName,
        )}
      />
      {suffix ? (
        <span
          aria-hidden
          className={cn(
            // 단위는 숫자보다 작고 흐리게(caption) — 값이 먼저 읽히게
            'pointer-events-none absolute top-1/2 -translate-y-1/2 text-[length:var(--text-caption)] text-[var(--color-text-tertiary)]',
            SUFFIX_RIGHT[resolvedSize],
          )}
        >
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
