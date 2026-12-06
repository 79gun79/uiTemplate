import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type PageHeaderProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** 페이지 제목 `<h1>` */
  title: ReactNode;
  /** 오른쪽 영역 — 등록 버튼, 기준일 같은 보조 정보 */
  actions?: ReactNode;
  /** 제목 앞 — 뒤로가기 아이콘 버튼 등. `<h1>` 밖에 둔다(제목에 버튼이 섞이지 않게) */
  leading?: ReactNode;
  /**
   * 제목 줄 아래 한 줄 — 상세 화면의 탭 목록 등. sticky 띠 안에 함께 들어가
   * 스크롤해도 제목과 같이 고정되고, 본문은 그 아래로 흐른다.
   */
  bottom?: ReactNode;
  /**
   * 본문이 스크롤돼도 제목 줄을 위에 고정한다. 기본 true.
   */
  sticky?: boolean;
  /** 제목에 합칠 className: 앱별 글자 크기·굵기 */
  titleClassName?: string;
};

/**
 * 페이지 제목 줄(제목 + 오른쪽 동작). `AppShell` 본문 안, 페이지 루트의 첫 자식으로 둔다.
 *
 * sticky 일 때 위·좌우로 본문 여백만큼 음수 여백을 주고 같은 값을 안쪽 여백으로 되돌려,
 * 처음 위치는 그대로이면서 고정될 때는 본문 맨 위·양 끝까지 배경이 채워진다. 아래쪽은 `pb-3` 띠
 * (스크롤되는 내용과 제목 사이 여유) — 페이지 루트가 `gap-3` 이면 `className="-mb-3"` 으로 간격을 맞춘다.
 * AppShell 밖에서는 변수가 없으므로 음수 여백이 0 이 되어 평범한 sticky 줄로 동작한다.
 *
 * `bottom` 이 있으면 바깥 띠가 세로로 쌓이고(제목 줄 → bottom), 둘이 한 띠로 함께 고정된다.
 * 없으면 구조는 예전 그대로(바깥 띠 = 제목 줄)라 기존 className 덮어쓰기가 그대로 먹는다.
 */
export function PageHeader({
  title,
  actions,
  leading,
  bottom,
  sticky = true,
  className,
  titleClassName,
  ...props
}: PageHeaderProps) {
  const heading = (
    <h1
      className={cn(
        'm-0 min-w-0 truncate text-[length:var(--text-heading-xs)] font-semibold text-[var(--color-text-primary)]',
        titleClassName,
      )}
    >
      {title}
    </h1>
  );
  const row = (
    <>
      {leading ? (
        <div className="flex min-w-0 items-center gap-1.5">
          <div className="flex shrink-0 items-center">{leading}</div>
          {heading}
        </div>
      ) : (
        heading
      )}
      {actions && (
        <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
      )}
    </>
  );
  // 제목 줄 최소 높이 = xs 버튼(28px) — 오른쪽 동작 버튼이 있는 페이지와 없는 페이지의 제목 줄 높이를 같게
  const rowClassName = 'flex min-h-7 items-center justify-between gap-3';

  return (
    <div
      className={cn(
        bottom ? 'flex flex-col gap-2' : rowClassName,
        sticky && [
          // sticky 기준선은 스크롤 영역의 안쪽 여백(padding-top) 아래라, 그만큼 위로 올려 붙여야
          // 본문 맨 위까지 배경이 닿는다(top-0 이면 여백 높이만큼 내용이 비친다).
          'sticky top-[calc(var(--app-content-pt,0px)*-1)] z-[var(--z-sticky)] pb-3',
          'mx-[calc(var(--app-content-px,0px)*-1)] px-[var(--app-content-px,0px)]',
          'mt-[calc(var(--app-content-pt,0px)*-1)] pt-[var(--app-content-pt,0px)]',
          'bg-[var(--app-content-bg,var(--color-bg-base))]',
        ],
        className,
      )}
      {...props}
    >
      {bottom ? (
        <>
          <div className={rowClassName}>{row}</div>
          {bottom}
        </>
      ) : (
        row
      )}
    </div>
  );
}
