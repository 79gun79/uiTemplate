'use client';

import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type FormSectionProps = Omit<ComponentProps<'section'>, 'title'> & {
  /** 섹션 제목(세로 막대 옆 굵은 글씨) */
  title: ReactNode;
  /** 제목 줄 오른쪽에 붙는 배지·버튼 등 */
  aside?: ReactNode;
  /** 막대에 합칠 className(색을 바꿀 때 `bg-[var(--color-tone-cyan-text)]`) */
  tickClassName?: string;
};

/**
 * 폼·상세 화면의 섹션 단위: **세로 막대 + 굵은 제목 + 본문**. 제목 줄 오른쪽에 `aside`(배지·버튼)를
 * 둘 수 있다. 시맨틱은 `<section>`이고 나머지 `<section>` 속성(`data-*`, `id` 등)은 그대로 전달된다.
 * 본문 박스(`DescriptionList`·표·카드)는 children 으로 넣는다.
 */
export function FormSection({
  title,
  aside,
  tickClassName,
  className,
  children,
  ...props
}: FormSectionProps) {
  return (
    <section className={cn('flex flex-col gap-[7px]', className)} {...props}>
      <div className="flex items-center gap-1.5 text-[length:var(--text-caption)] font-bold text-[var(--color-text-primary)]">
        <span
          aria-hidden
          className={cn(
            'inline-block h-[12px] w-[3px] bg-[var(--color-bg-accent)]',
            tickClassName,
          )}
        />
        {title}
        {aside}
      </div>
      {children}
    </section>
  );
}
