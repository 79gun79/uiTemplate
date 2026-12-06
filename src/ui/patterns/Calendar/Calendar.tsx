'use client';

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker, type DayPickerProps } from 'react-day-picker';
// date-fns 의 ko 는 날짜 표기만 바꾸고, 이전/다음 달·연도 선택 같은 접근성 라벨은 영어로 남는다.
import { ko } from 'react-day-picker/locale/ko';

import { buttonVariants } from '../../components/Button/Button';
import { cn } from '../../utils/cn';

export type CalendarProps = DayPickerProps;

/**
 * react-day-picker는 shadcn/ui 생태계의 사실상 표준 캘린더 엔진(Radix에는
 * 캘린더 프리미티브가 없음). Day(td)에만 selected/today/outside/disabled
 * 모디파이어 클래스가 적용되고 DayButton(button)에는 안 붙으므로, `day`를
 * `group/day`로 표시하고 `day_button`에서 `group-data-[..]/day:`로 내부
 * 버튼 스타일을 끌어온다.
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  locale = ko,
  formatters,
  components,
  ...props
}: CalendarProps) {
  const isDropdownCaption = captionLayout !== 'label';

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        // 연도 드롭다운 기본 표기는 "2026" 이라 "10월" 옆에서 단위가 사라진다.
        ...(locale.code?.startsWith('ko') && {
          formatYearDropdown: (year: Date) => `${year.getFullYear()}년`,
        }),
        ...formatters,
      }}
      className={cn('p-3', className)}
      classNames={{
        months: 'relative flex flex-col gap-4 sm:flex-row',
        month: 'flex w-full flex-col gap-4',
        nav: 'absolute inset-x-0 top-0 flex w-full items-center justify-between',
        button_previous: cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'size-8 p-0',
        ),
        button_next: cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'size-8 p-0',
        ),
        // nav 는 absolute 오버레이라, 좌우 버튼 폭(size-8)만큼 비워야 드롭다운이 버튼 밑에 깔리지 않는다.
        month_caption: 'flex h-8 w-full items-center justify-center px-8',
        dropdowns: 'flex h-8 items-center justify-center gap-1.5',
        // relative 여야 absolute 인 nav 위로 올라와 드롭다운 클릭을 받는다.
        dropdown_root: cn(
          'relative rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)]',
          'hover:bg-[var(--color-bg-subtle)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-border-accent)]',
        ),
        // 네이티브 select 를 투명하게 덮어 두고, 보이는 건 caption_label 이 그린다(키보드·스크린리더·모바일 휠 그대로).
        dropdown: 'absolute inset-0 cursor-pointer opacity-0',
        caption_label: cn(
          'text-sm font-medium text-[var(--color-text-primary)] select-none',
          isDropdownCaption &&
            'flex h-8 items-center gap-1 pr-1.5 pl-2.5 [&>svg]:size-3.5 [&>svg]:text-[var(--color-text-tertiary)]',
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday:
          'w-9 flex-1 text-[0.8rem] font-normal text-[var(--color-text-tertiary)] select-none',
        week: 'mt-2 flex w-full',
        day: cn(
          'group/day relative aspect-square w-full min-w-9 p-0 text-center select-none',
          '[&:first-child[data-selected=true]_button]:rounded-l-[var(--radius-md)]',
          '[&:last-child[data-selected=true]_button]:rounded-r-[var(--radius-md)]',
        ),
        day_button: cn(
          buttonVariants({ variant: 'ghost', size: 'sm' }),
          'size-9 w-full p-0 font-normal',
          'group-data-[today=true]/day:bg-[var(--color-bg-muted)]',
          // 오늘 날짜가 선택된 날짜이기도 하면(기본값) 선택 강조가 항상 이겨야 합니다.
          'group-data-[selected=true]/day:!bg-[var(--color-bg-accent)] group-data-[selected=true]/day:!text-[var(--color-text-on-solid)]',
          'group-data-[selected=true]/day:hover:!bg-[var(--color-bg-accent-hover)]',
          'group-data-[outside=true]/day:text-[var(--color-text-disabled)] group-data-[outside=true]/day:opacity-50',
          'group-data-[disabled=true]/day:pointer-events-none group-data-[disabled=true]/day:text-[var(--color-text-disabled)] group-data-[disabled=true]/day:opacity-50',
        ),
        range_start:
          'rounded-l-[var(--radius-md)] bg-[var(--color-bg-accent-subtle)]',
        range_end:
          'rounded-r-[var(--radius-md)] bg-[var(--color-bg-accent-subtle)]',
        range_middle: 'rounded-none bg-[var(--color-bg-accent-subtle)]',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClassName }) => {
          const iconClassName = cn('size-4', chevronClassName);
          if (orientation === 'left')
            return <ChevronLeft className={iconClassName} />;
          if (orientation === 'right')
            return <ChevronRight className={iconClassName} />;
          return <ChevronDown className={iconClassName} />;
        },
        ...components,
      }}
      {...props}
    />
  );
}
