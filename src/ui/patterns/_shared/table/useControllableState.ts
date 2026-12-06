'use client';

import type { Updater } from '@tanstack/react-table';
import { useState } from 'react';

/**
 * `value`를 넘기면 controlled, 생략하면 내부 상태로 동작하는 TanStack 상태
 * 한 조각(선택·정렬 등). setter는 TanStack이 주는 `Updater`(값 또는 함수)를
 * 그대로 받아, 계산한 다음 값으로 `onChange`를 호출한다.
 */
export function useControllableState<T>(
  value: T | undefined,
  onChange: ((next: T) => void) | undefined,
  defaultValue: T,
) {
  const [internalValue, setInternalValue] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internalValue;

  const setValue = (updater: Updater<T>) => {
    const next =
      typeof updater === 'function'
        ? (updater as (old: T) => T)(current)
        : updater;

    if (!isControlled) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  return [current, setValue, isControlled] as const;
}
