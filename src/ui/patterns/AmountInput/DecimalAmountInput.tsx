'use client';

import type { ChangeEvent, ComponentProps } from 'react';
import { useLayoutEffect, useRef } from 'react';

import type { FieldSize } from '../../components/fieldSize';
import { Input } from '../../components/Input/Input';
import { cn } from '../../utils/cn';
import {
  decimalCaretAfterFormat,
  formatDecimalText,
  normalizeDecimalText,
} from './decimal-amount';

export type DecimalAmountInputProps = Omit<
  ComponentProps<'input'>,
  'size' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'
> & {
  /** 쉼표 없는 금액 문자열('1234.5'). 비었으면 '' */
  value: string;
  onChange: (value: string) => void;
  /** 소수 자릿수 상한. 0 이면 정수만. 기본 6 */
  maxFractionDigits?: number;
  /** 높이 단계. 기본 Input 과 같음(`lg`) */
  size?: FieldSize;
  /** 바깥 틀 className(너비 등). 입력칸에는 `inputClassName` */
  className?: string;
  inputClassName?: string;
};

/**
 * 소수 금액 입력칸 — AmountInput 의 소수 · 문자열 버전(단가 등).
 * 숫자와 소수점 하나만 받고 치는 동안 천 단위 쉼표를 넣는다. 값은 쉼표 없는 문자열이라
 * number 정밀도를 넘는 자릿수도 그대로 보낸다. 받은 값은 자르거나 반올림하지 않고 그대로 보인다.
 */
export function DecimalAmountInput({
  value,
  onChange,
  maxFractionDigits = 6,
  size,
  className,
  inputClassName,
  ...inputProps
}: DecimalAmountInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (pendingCaret.current === null || !input) return;
    input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const next = normalizeDecimalText(raw, maxFractionDigits);
    pendingCaret.current = decimalCaretAfterFormat(
      raw,
      event.target.selectionStart ?? raw.length,
      formatDecimalText(next),
      maxFractionDigits,
    );
    onChange(next);
  };

  return (
    <span className={cn('relative inline-flex w-full min-w-0', className)}>
      <Input
        {...inputProps}
        ref={inputRef}
        type="text"
        inputMode={maxFractionDigits > 0 ? 'decimal' : 'numeric'}
        autoComplete="off"
        size={size ?? 'lg'}
        value={formatDecimalText(value)}
        onChange={handleChange}
        className={cn('text-right tabular-nums', inputClassName)}
      />
    </span>
  );
}
