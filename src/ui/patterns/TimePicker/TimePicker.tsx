'use client';

import { Clock } from 'lucide-react';
import type { ComponentProps, ComponentPropsWithoutRef } from 'react';
import { useCallback, useState } from 'react';

import { Button } from '../../components/Button/Button';
import {
  DEFAULT_FIELD_SIZE,
  FIELD_TRIGGER_BUTTON_CLASS,
  type FieldSize,
} from '../../components/fieldSize';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../components/Popover/Popover';
import { cn } from '../../utils/cn';
import {
  formatHm,
  formatHmLabel,
  getMinuteOptions,
  type Hm,
  isWithinRange,
  parseHm,
  pickMinuteForHour,
} from './hm';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

export type TimePickerProps = {
  /** 제어 모드 값: `'HH:mm'`(24시간).*/
  value?: string;
  /** 비제어 모드 초기값 `'HH:mm'` */
  defaultValue?: string;
  /** 시 또는 분을 고를 때마다 `'HH:mm'` 로 호출된다.<br/>분을 고르면 팝오버가 닫힌다 */
  onChange?: (value: string) => void;
  /** 분 목록 간격(분). 기본 5분 간격*/
  minuteStep?: number;
  /** 이 시각보다 이른 시·분은 고를 수 없다 `'HH:mm'`*/
  min?: string;
  /** 이 시각보다 늦은 시·분은 고를 수 없다 `'HH:mm'`*/
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  /** 트리거 높이: xs 28 / sm 32 / md 40 / lg 48px. 기본 `lg` */
  size?: FieldSize;
  className?: string;
  align?: ComponentProps<typeof PopoverContent>['align'];
  side?: ComponentProps<typeof PopoverContent>['side'];
  sideOffset?: ComponentProps<typeof PopoverContent>['sideOffset'];
} & Omit<
  ComponentPropsWithoutRef<'button'>,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'disabled'
  | 'className'
  | 'children'
  | 'type'
>;

/** 팝오버가 열릴 때 선택된 항목을 목록 가운데로 스크롤 */
function useScrollSelectedIntoView() {
  return useCallback((list: HTMLDivElement | null) => {
    const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !selected) return;
    list.scrollTop =
      selected.offsetTop - list.clientHeight / 2 + selected.clientHeight / 2;
  }, []);
}

/** 시 또는 분 세로 목록 — 스크롤은 되지만 스크롤바는 숨긴다(휠 · 터치 · 키보드로 이동) */
function TimeColumn({
  label,
  options,
  selected,
  isDisabled,
  onSelect,
}: {
  label: string;
  options: number[];
  selected: number | undefined;
  isDisabled: (option: number) => boolean;
  onSelect: (option: number) => void;
}) {
  const scrollRef = useScrollSelectedIntoView();

  return (
    <div className="flex w-14 flex-col">
      <p className="pb-1 text-center text-[length:var(--text-caption)] text-[var(--color-text-tertiary)]">
        {label}
      </p>
      <div
        ref={scrollRef}
        role="listbox"
        aria-label={label}
        className="flex max-h-56 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {options.map((option) => {
          const isSelected = option === selected;
          return (
            <Button
              key={option}
              type="button"
              role="option"
              aria-selected={isSelected}
              variant="ghost"
              size="xs"
              disabled={isDisabled(option)}
              onClick={() => onSelect(option)}
              className={cn(
                'shrink-0 justify-center tabular-nums',
                isSelected &&
                  // Calendar 의 선택된 날과 같은 색
                  'bg-[var(--color-bg-accent)] text-[var(--color-text-on-solid)] hover:bg-[var(--color-bg-accent-hover)] hover:text-[var(--color-text-on-solid)]',
              )}
            >
              {String(option).padStart(2, '0')}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Popover(트리거) + 시·분 목록으로 시간을 고르는 선택기. DatePicker 와 같은 트리거 모양·크기 단계를 쓴다.
 * 값은 `'HH:mm'`(24시간) 문자열이다. value/onChange 를 주면 제어 모드, defaultValue 만 주면 비제어 모드.
 * 단계에 맞지 않는 값(예: 07:52)도 그대로 표시한다 — 목록에서 고를 때만 `minuteStep` 단위가 된다.
 */
export function TimePicker(props: TimePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    minuteStep = 5,
    min,
    max,
    placeholder = '시간 선택',
    disabled,
    size = DEFAULT_FIELD_SIZE,
    className,
    align,
    side,
    sideOffset,
    ...rest
  } = props;
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');
  const isControlled = 'value' in props;
  const selected = parseHm(isControlled ? value : internalValue);
  const minHm = parseHm(min);
  const maxHm = parseHm(max);
  const minutes = getMinuteOptions(minuteStep);

  const commit = (next: Hm) => {
    const text = formatHm(next);
    if (!isControlled) setInternalValue(text);
    onChange?.(text);
  };

  const handleHour = (hour: number) => {
    const minute = pickMinuteForHour(
      hour,
      selected?.minute ?? 0,
      minutes,
      minHm,
      maxHm,
    );
    if (minute !== undefined) commit({ hour, minute });
  };

  const handleMinute = (minute: number) => {
    // 시를 아직 안 골랐으면 고를 수 있는 첫 시를 쓴다
    const hour =
      selected?.hour ??
      HOURS.find((h) => isWithinRange({ hour: h, minute }, minHm, maxHm));
    if (hour === undefined) return;
    commit({ hour, minute });
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-[140px] justify-start gap-2 bg-[var(--color-bg-surface)] font-normal tabular-nums',
            FIELD_TRIGGER_BUTTON_CLASS[size],
            !selected && 'text-[var(--color-text-tertiary)]',
            'aria-invalid:border-[var(--color-border-error)] aria-invalid:focus-visible:ring-[var(--color-border-error)]',
            className,
          )}
          {...rest}
        >
          <Clock className="size-4" />
          {selected ? formatHmLabel(selected) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-auto gap-1 p-2"
        // 모달 Dialog 안에서도 시 · 분 목록 휠 스크롤이 되게 — 포털된 팝오버는 Dialog 스크롤 잠금(document 리스너)에서
        // 바깥으로 취급돼 막힌다(Combobox 와 같은 처리).
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
        align={align ?? 'start'}
        side={side}
        sideOffset={sideOffset}
      >
        <TimeColumn
          label="시"
          options={HOURS}
          selected={selected?.hour}
          isDisabled={(hour) =>
            pickMinuteForHour(hour, 0, minutes, minHm, maxHm) === undefined
          }
          onSelect={handleHour}
        />
        <div
          aria-hidden
          className="mx-1 w-px self-stretch bg-[var(--color-border-default)]"
        />
        <TimeColumn
          label="분"
          options={minutes}
          selected={selected?.minute}
          isDisabled={(minute) =>
            selected !== undefined &&
            !isWithinRange({ hour: selected.hour, minute }, minHm, maxHm)
          }
          onSelect={handleMinute}
        />
      </PopoverContent>
    </Popover>
  );
}
