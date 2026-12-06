'use client';

import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { CalendarDays, CalendarIcon } from 'lucide-react';
import type { ComponentProps, ComponentPropsWithoutRef } from 'react';
import { useEffect, useState } from 'react';

import { Button } from '../../components/Button/Button';
import {
  DEFAULT_FIELD_SIZE,
  FIELD_TRIGGER_BUTTON_CLASS,
  type FieldSize,
} from '../../components/fieldSize';
import { Input } from '../../components/Input/Input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../components/Popover/Popover';
import { cn } from '../../utils/cn';
import { Calendar, type CalendarProps } from '../Calendar/Calendar';
import { getDropdownNavRange } from '../Calendar/navRange';
import { formatYmd, isValidYmd, maskYmd, parseYmd } from './ymd';

/**
 * 직접 입력 모드의 달력 버튼 자리. 아이콘 오른쪽 여백(버튼 `right` + 버튼 패딩 2px)이 입력칸의 왼쪽
 * 글자 여백(`FIELD_CONTROL_CLASS` 의 px)과 같도록 맞춰 좌우가 대칭이다. xs 는 ERP 의 촘촘한 모양(아이콘
 * 14px, 오른쪽 6px)을 그대로 쓴다.
 */
const EDITABLE_ICON: Record<
  FieldSize,
  { pad: string; button: string; icon: string }
> = {
  xs: { pad: 'pr-7', button: 'right-1', icon: 'size-3.5' },
  sm: { pad: 'pr-9', button: 'right-2.5', icon: 'size-3.5' },
  md: { pad: 'pr-11', button: 'right-3.5', icon: 'size-4' },
  lg: { pad: 'pr-11', button: 'right-3.5', icon: 'size-4' },
};

export type DatePickerProps = {
  /** 제어 모드일 때 선택된 날짜. */
  value?: Date;
  /** 비제어 모드일 때 초기 선택 날짜. */
  defaultValue?: Date;
  /** 날짜가 선택될 때 호출된다 (선택과 동시에 팝오버가 닫힌다). */
  onChange?: (date: Date | undefined) => void;
  /** 선택된 날짜가 없을 때 트리거에 표시할 문구. */
  placeholder?: string;
  disabled?: boolean;
  /** 트리거 높이 단계: xs 28 / sm 32 / md 40 / lg 48px. 기본 `lg` */
  size?: FieldSize;
  /**
   * 직접 입력 모드. 버튼 대신 **`YYYY-MM-DD` 마스크 입력칸 + 오른쪽 달력 버튼**을 그린다 — 타이핑과
   * 달력 선택을 병행한다. 숫자만 쳐도 하이픈이 자동으로 들어가고, **완전하고 유효한** 날짜가 될 때만
   * `onChange(Date)` 가 호출된다(지우거나 불완전하면 `onChange(undefined)`). 이 모드에서
   * `className`은 래퍼(너비·마진 등 레이아웃)에, `inputClassName`은 입력칸에 붙고, 나머지 속성
   * (`id`·`aria-invalid`·`aria-label` …)은 입력칸에 전달된다.
   */
  editable?: boolean;
  /** `editable` 일 때 입력칸에 합칠 className */
  inputClassName?: string;
  /**
   * `editable` 일 때 입력 중인 **원문 텍스트**(마스크 적용 후, 불완전한 값 포함)를 알려 준다. 불완전한
   * 입력을 문자열 상태로 들고 있어야 하는 폼(제출 시 "형식 오류" 안내)이 쓴다. `onChange` 뒤에 호출된다.
   */
  onInputChange?: (text: string) => void;
  className?: string;
  /** 캘린더 팝오버의 트리거 대비 정렬.<br/>
   * 화면 가장자리에 붙는 트리거는 'start'/'end'로 보정한다. */
  align?: ComponentProps<typeof PopoverContent>['align'];
  /** 캘린더 팝오버가 트리거의 어느 쪽에 뜰지. */
  side?: ComponentProps<typeof PopoverContent>['side'];
  /** 캘린더 팝오버와 트리거 사이 간격. */
  sideOffset?: ComponentProps<typeof PopoverContent>['sideOffset'];
  /** Calendar에 그대로 전달할 나머지 props (mode/selected/onSelect는 DatePicker가 관리). */
  calendarProps?: Omit<CalendarProps, 'mode' | 'selected' | 'onSelect'>;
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

/**
 * Popover(트리거) + Calendar(단일 날짜 선택)를 조합한 날짜 선택기.
 * value/onChange를 주면 제어 모드, defaultValue만 주면 비제어 모드로 동작한다.
 */
export function DatePicker(props: DatePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    placeholder = '날짜 선택',
    disabled,
    size = DEFAULT_FIELD_SIZE,
    editable = false,
    inputClassName,
    onInputChange,
    className,
    align,
    side,
    sideOffset,
    calendarProps,
    ...rest
  } = props;
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<Date | undefined>(
    defaultValue,
  );
  // 값이 비었다고(undefined) 비제어로 바꾸면, 선택을 해제했을 때 예전 내부 값이 다시 보인다.
  const isControlled = 'value' in props;
  const selected = isControlled ? value : internalValue;

  // editable: 입력칸의 원문 텍스트. 선택된 날짜가 바뀌면(달력·외부) 그 날짜로 맞추되,
  // 타이핑 중인 불완전한 값을 덮어쓰지 않는다.
  const [text, setText] = useState(selected ? formatYmd(selected) : '');
  const selectedTime = selected?.getTime();
  useEffect(() => {
    if (!editable) {
      return;
    }
    setText((current) => {
      if (parseYmd(current)?.getTime() === selectedTime) {
        return current; // 이미 같은 날짜를 가리킨다
      }
      if (selectedTime === undefined && !isValidYmd(current)) {
        return current; // 값이 비었고 입력은 불완전한 채 진행 중
      }
      return selectedTime === undefined
        ? ''
        : formatYmd(new Date(selectedTime));
    });
  }, [editable, selectedTime]);

  const commit = (date: Date | undefined) => {
    if (!isControlled) {
      setInternalValue(date);
    }
    onChange?.(date);
  };

  const handleSelect = (date: Date | undefined) => {
    commit(date);
    if (editable) {
      setText(date ? formatYmd(date) : '');
    }
    setOpen(false);
  };

  const calendar = (
    <Calendar
      defaultMonth={selected}
      captionLayout="dropdown"
      {...getDropdownNavRange([selected])}
      // 달마다 5주/6주로 높이가 바뀌면 Radix 가 충돌 계산을 다시 해 팝오버가 위아래로 뒤집힌다.
      fixedWeeks
      {...calendarProps}
      mode="single"
      selected={selected}
      onSelect={handleSelect}
    />
  );

  if (editable) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <span
          className={cn(
            'relative inline-flex w-[240px] min-w-0 items-center',
            className,
          )}
        >
          <Input
            // 나머지 속성(id·aria-*·name …)은 먼저 깔고, 아래 명시한 속성이 이긴다
            {...(rest as Omit<ComponentProps<'input'>, 'size'>)}
            type="text"
            inputMode="numeric"
            maxLength={10}
            size={size}
            placeholder={
              placeholder === '날짜 선택' ? 'YYYY-MM-DD' : placeholder
            }
            value={text}
            disabled={disabled}
            className={cn('w-full', EDITABLE_ICON[size].pad, inputClassName)}
            onChange={(event) => {
              const next = maskYmd(event.target.value);
              setText(next);
              const parsed = parseYmd(next);
              if (parsed) {
                if (parsed.getTime() !== selected?.getTime()) {
                  commit(parsed);
                }
              } else if (selected !== undefined) {
                commit(undefined); // 지우거나 불완전하면 값 없음
              }
              onInputChange?.(next);
            }}
          />
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              tabIndex={-1}
              aria-label="달력에서 날짜 선택"
              title={disabled ? undefined : '달력에서 선택'}
              className={cn(
                'absolute top-1/2 flex -translate-y-1/2 items-center rounded-[var(--radius-sm)] p-0.5 text-[var(--color-text-tertiary)] transition-colors outline-none hover:text-[var(--color-text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] disabled:pointer-events-none disabled:text-[var(--color-text-disabled)]',
                EDITABLE_ICON[size].button,
              )}
            >
              <CalendarDays className={EDITABLE_ICON[size].icon} aria-hidden />
            </button>
          </PopoverTrigger>
        </span>
        <PopoverContent
          className="w-auto p-0"
          align={align ?? 'end'}
          side={side}
          sideOffset={sideOffset}
        >
          {calendar}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-[240px] justify-start gap-2 bg-[var(--color-bg-surface)] font-normal',
            FIELD_TRIGGER_BUTTON_CLASS[size],
            !selected && 'text-[var(--color-text-tertiary)]',
            'aria-invalid:border-[var(--color-border-error)] aria-invalid:focus-visible:ring-[var(--color-border-error)]',
            className,
          )}
          {...rest}
        >
          <CalendarIcon className="size-4" />
          {selected
            ? format(selected, 'yyyy년 M월 d일', { locale: ko })
            : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0"
        align={align ?? 'center'}
        side={side}
        sideOffset={sideOffset}
      >
        {calendar}
      </PopoverContent>
    </Popover>
  );
}
