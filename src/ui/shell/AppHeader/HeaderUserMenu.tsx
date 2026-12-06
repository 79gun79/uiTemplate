'use client';

import { ChevronDown, ChevronRight } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '../../components/Avatar/Avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/DropdownMenu/DropdownMenu';
import { cn } from '../../utils/cn';
import {
  type AppHeaderVariant,
  headerTriggerClass,
  type ShellIcon,
} from '../shared';

export type HeaderUser = {
  name: string;
  /** 이름과 이메일 사이 보조 정보. (예: `인사팀 · 대리`) 비어 있으면 줄을 그리지 않는다. */
  subtitle?: string;
  email?: string;
  /** 아바타 이니셜. 생략하면 이름의 첫 글자를 쓴다. */
  initials?: string;
  /** 프로필 이미지. 로드에 실패하면 이니셜로 폴백된다. */
  imageSrc?: string;
};

export type HeaderUserMenuItem = {
  id?: string;
  label: string;
  icon?: ShellIcon;
  /** `destructive`는 로그아웃·탈퇴처럼 되돌리기 어려운 항목에 쓴다. */
  variant?: 'default' | 'destructive';
  /** 이 항목 위에 구분선을 그린다. */
  separatorBefore?: boolean;
  onSelect?: () => void;
};

export type HeaderUserMenuProps = {
  user: HeaderUser;
  items?: HeaderUserMenuItem[];
  /**
   * 메뉴 머리말(이름·이메일)과 항목 사이에 끼우는 **임의 콘텐츠** — 계정 유형 배지, 권한 태그 칩,
   * 소속 안내처럼 앱마다 다른 정보. 구분선으로 위아래와 나뉜다. 클릭 가능한 요소가 필요하면
   * `items` 를 쓰고, 여기에는 읽기 전용 표시를 둔다.
   */
  content?: ReactNode;
  /**
   * 주면 머리말(이름·보조 정보·이메일) 전체가 메뉴 항목이 되어 클릭·Enter로
   * 이 콜백을 부른다. (예: 내 정보로 이동) 선택하면 메뉴는 닫힌다.
   */
  onUserSelect?: () => void;
  /** `onUserSelect` 항목의 스크린리더용 동작 설명. */
  userSelectLabel?: string;
  /**
   * `AppHeader`의 `variant`를 그대로 받아 트리거 색을 맞춘다. `items`의
   * `variant`(`'default' | 'destructive'`, 항목 강조용)와는 무관한 값이다.
   */
  variant?: AppHeaderVariant;
};

/**
 * 앱이 밀도를 바꿀 수 있는 값(괄호는 기본값). 메뉴는 portal 로 body 아래에 그려지므로 셸 요소가
 * 아니라 `:root` 에서 덮어쓴다.
 * - 트리거(데스크탑): `--app-user-menu-trigger-h`(2rem) · `--app-user-menu-trigger-max-w`(10rem) ·
 *   `--app-user-menu-trigger-text`(`--text-body-sm`) · `--app-user-menu-trigger-fg` · `--app-user-menu-trigger-icon-fg`(헤더 색)
 * - 메뉴: `--app-user-menu-width`(내용 폭) · `--app-user-menu-min-w`(10rem) · `--app-user-menu-max-w`(화면 폭) · `--app-user-menu-header-py`(0.625rem, 머리말이 항목이 아니면 0.5rem) ·
 *   `--app-user-menu-info-gap`(0.125rem) · `--app-user-menu-name-text`(`--text-body-sm`) · `--app-user-menu-name-weight`(500) ·
 *   `--app-user-menu-meta-text`(0.75rem) · `--app-user-menu-meta-leading`(1rem) — 보조 정보·이메일 줄
 */
export function HeaderUserMenu({
  user,
  items = [],
  content,
  onUserSelect,
  userSelectLabel = '내 정보 보기',
  variant = 'solid',
}: HeaderUserMenuProps) {
  const initials = user.initials ?? user.name.trim().charAt(0);
  const metaClass =
    'truncate text-[length:var(--app-user-menu-meta-text,0.75rem)] leading-[var(--app-user-menu-meta-leading,1rem)]';
  const userInfo = (
    <>
      <span className="truncate text-[length:var(--app-user-menu-name-text,var(--text-body-sm))] [font-weight:var(--app-user-menu-name-weight,500)] text-[var(--color-text-primary)]">
        {user.name}
      </span>
      {user.subtitle && (
        <span className={cn(metaClass, 'text-[var(--color-text-secondary)]')}>
          {user.subtitle}
        </span>
      )}
      {user.email && (
        <span className={cn(metaClass, 'text-[var(--color-text-tertiary)]')}>
          {user.email}
        </span>
      )}
    </>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          // 모바일·태블릿은 아바타만 남긴 원형 타겟이다. 헤더 오른쪽에서 이름은
          // 가장 먼저 버려도 되는 정보다 — 아바타가 이미 "내 계정"을 가리키고,
          // 이름은 열린 메뉴 머리말에서 다시 읽을 수 있다.
          'flex size-9 items-center justify-center rounded-full',
          // 데스크탑에서만 이름+화살표가 붙으면서 알약 모양으로 늘어난다.
          'lg:h-[var(--app-user-menu-trigger-h,2rem)] lg:w-auto lg:max-w-[var(--app-user-menu-trigger-max-w,10rem)] lg:justify-start lg:gap-2 lg:rounded-[var(--radius-md)] lg:px-2',
          'text-[length:var(--app-user-menu-trigger-text,var(--text-body-sm))] font-semibold transition-colors outline-none',
          headerTriggerClass(variant),
        )}
        aria-label={`${user.name} 계정 메뉴`}
      >
        <Avatar size="sm">
          {user.imageSrc && <AvatarImage src={user.imageSrc} alt="" />}
          <AvatarFallback size="sm">{initials}</AvatarFallback>
        </Avatar>
        <span className="hidden truncate text-[color:var(--app-user-menu-trigger-fg,currentColor)] lg:inline">
          {user.name}
        </span>
        <ChevronDown className="hidden size-4 shrink-0 text-[color:var(--app-user-menu-trigger-icon-fg,currentColor)] lg:block" />
      </DropdownMenuTrigger>

      {/* 360px 뷰포트에서도 좌우 여백이 남게 폭을 제한한다. */}
      <DropdownMenuContent
        align="end"
        collisionPadding={16}
        className="w-[var(--app-user-menu-width,auto)] max-w-[min(var(--app-user-menu-max-w,100vw),calc(100vw-2rem))] min-w-[var(--app-user-menu-min-w,10rem)]"
      >
        {/* 이름은 좁은 화면에서 트리거가 감추므로 여기서 항상 보여준다. 넓은
            화면에서는 트리거와 중복되지만, 조건부로 감추면 email이 없는 계정에서
            머리말이 빈 채로 남는다. */}
        {onUserSelect ? (
          <DropdownMenuItem
            onSelect={onUserSelect}
            className="cursor-pointer gap-3 py-[var(--app-user-menu-header-py,0.625rem)] data-[highlighted]:text-[var(--color-text-primary)]"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-[var(--app-user-menu-info-gap,0.125rem)]">
              {userInfo}
              <span className="sr-only">{userSelectLabel}</span>
            </span>
            <ChevronRight
              aria-hidden
              className="text-[var(--color-text-tertiary)]"
            />
          </DropdownMenuItem>
        ) : (
          <DropdownMenuLabel className="flex flex-col gap-[var(--app-user-menu-info-gap,0.125rem)] py-[var(--app-user-menu-header-py,0.5rem)]">
            {userInfo}
          </DropdownMenuLabel>
        )}
        {content && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5">{content}</div>
          </>
        )}
        {items.length > 0 && <DropdownMenuSeparator />}

        {items.map((item, index) => {
          const Icon = item.icon;

          return (
            <Fragment key={item.id ?? item.label}>
              {item.separatorBefore && index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem variant={item.variant} onSelect={item.onSelect}>
                {Icon && <Icon className="size-4" />}
                {item.label}
              </DropdownMenuItem>
            </Fragment>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
