'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { type CSSProperties, useRef, useState } from 'react';

import { cn } from '../../utils/cn';
import type { HeaderNotification } from './HeaderNotifications';

/** 펼친 설명 카드의 안쪽 여백(px) — 카드 글자가 원래 설명 글자와 같은 자리에 오도록 위치 계산에 쓴다. */
const OVERLAY_PAD_X = 8;
const OVERLAY_PAD_Y = 6;

/**
 * 펼친 설명 카드 모양. 어두운 툴팁이 아니라 목록과 같은 면(흰 배경·얇은 테두리)으로 그려
 * 별도 팝업이 아니라 "잘린 문장이 그 자리에서 펼쳐진 것"처럼 보이게 한다.
 * 패딩은 OVERLAY_PAD_X/Y와 같은 값(px-2 = 8px, py-1.5 = 6px)이어야 글자 위치가 맞는다.
 */
const OVERLAY_CLASS = cn(
  'z-[var(--z-tooltip)] px-2 py-1.5',
  'rounded-[var(--radius-md)] border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-md',
  // break-keep: 한국어를 단어 중간("서/명")이 아니라 띄어쓰기에서 줄바꿈한다
  'text-[length:var(--text-body-sm)] break-words break-keep whitespace-pre-line text-[var(--color-text-secondary)]',
  // 마우스가 카드를 통과해 아래 항목에 그대로 닿게 한다(가림·클릭 가로채기 방지)
  'pointer-events-none',
  'data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0',
  'data-[state=instant-open]:animate-in data-[state=instant-open]:fade-in-0',
);

/**
 * Radix는 Content를 위치 잡기용 래퍼(`data-radix-popper-content-wrapper`)로 한 번 더 감싸는데,
 * 그 래퍼는 마우스를 받는다. 카드가 커서 바로 아래(설명·시간 줄)에 열리면 래퍼가 커서를 가로채
 * 항목에서 마우스가 나간 것으로 처리돼 곧바로 닫힌다 — 래퍼도 마우스를 통과시킨다.
 * (Radix가 래퍼 style에 pointer-events를 쓰지 않아 React가 이 값을 덮어쓰지 않는다)
 */
function passPointerThroughWrapper(node: HTMLDivElement | null) {
  if (node?.parentElement) node.parentElement.style.pointerEvents = 'none';
}

type OverlayLayout = {
  sideOffset: number;
  alignOffset: number;
  width: number;
};

// 키보드 포커스인지 — 마우스로 벨을 눌러 팝오버가 첫 항목에 자동 포커스를 줄 때는 false다.
// :focus-visible을 모르는 환경(오래된 브라우저·테스트 DOM)에서는 툴팁을 띄우지 않는 쪽으로.
function isKeyboardFocused(element: HTMLElement) {
  try {
    return element.matches(':focus-visible');
  } catch {
    return false;
  }
}

/**
 * 툴팁은 항목(버튼) 전체를 기준으로 위치를 잡는다. 항목 아래쪽(side=bottom)에서 음수 간격만큼
 * 끌어올리고 왼쪽 여백만큼 밀어, 카드 글자가 원래 설명 줄 위에 정확히 겹치게 한다.
 * 너비도 설명 칸과 같게 해 펼친 문장이 같은 폭에서 줄바꿈된다.
 */
function measureOverlay(
  button: HTMLElement,
  description: HTMLElement,
): OverlayLayout {
  const buttonRect = button.getBoundingClientRect();
  const descriptionRect = description.getBoundingClientRect();
  return {
    sideOffset: descriptionRect.top - OVERLAY_PAD_Y - buttonRect.bottom,
    alignOffset: descriptionRect.left - OVERLAY_PAD_X - buttonRect.left,
    width: descriptionRect.width + OVERLAY_PAD_X * 2,
  };
}

export function HeaderNotificationItem({
  item,
  divider,
  onSelect,
}: {
  item: HeaderNotification;
  divider: boolean;
  onSelect?: (id: string) => void;
}) {
  const Icon = item.icon;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const descriptionRef = useRef<HTMLSpanElement>(null);
  const hoveredRef = useRef(false);
  const [layout, setLayout] = useState<OverlayLayout | null>(null);

  // 설명이 말줄임(…)으로 잘렸을 때만, 그리고 실제로 마우스를 올렸거나 키보드로 왔을 때만 연다.
  // 팝오버가 열리며 첫 항목에 자동 포커스를 줘도 저절로 뜨지 않게 한다. 열 때마다 위치를 다시 잰다.
  const handleOpenChange = (open: boolean) => {
    const description = descriptionRef.current;
    const button = buttonRef.current;
    if (!open || !description || !button) {
      setLayout(null);
      return;
    }
    const truncated = description.scrollWidth > description.clientWidth;
    const intended = hoveredRef.current || isKeyboardFocused(button);
    setLayout(
      truncated && intended ? measureOverlay(button, description) : null,
    );
  };

  const button = (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => onSelect?.(item.id)}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      className={cn(
        'flex gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--color-bg-muted)]',
        divider && 'border-b border-[var(--color-border-default)]',
      )}
    >
      {Icon && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-accent-subtle)] text-[var(--color-text-accent)]">
          <Icon className="size-4" />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-start justify-between gap-2">
          <span className="text-[length:var(--text-body-sm)] font-medium text-[var(--color-text-primary)]">
            {item.title}
          </span>
          {item.unread && (
            <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[var(--color-bg-error)]" />
          )}
        </span>
        {item.description && (
          <span
            ref={descriptionRef}
            className="truncate text-[length:var(--text-body-sm)] text-[var(--color-text-tertiary)]"
          >
            {item.description}
          </span>
        )}
        {item.time && (
          <span className="text-[length:var(--text-body-sm)] text-[var(--color-text-disabled)]">
            {item.time}
          </span>
        )}
      </span>
    </button>
  );

  if (!item.description) return button;

  return (
    // disableHoverableContent: 카드 위로 마우스를 옮겨도 열어 두지 않는다 — 항목을 벗어나면 바로 닫혀
    // 아래 알림을 가린 채 남지 않는다(카드는 pointer-events-none이라 어차피 잡을 수도 없다)
    <TooltipPrimitive.Root
      open={layout !== null}
      onOpenChange={handleOpenChange}
      disableHoverableContent
    >
      <TooltipPrimitive.Trigger asChild>{button}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          ref={passPointerThroughWrapper}
          side="bottom"
          align="start"
          sideOffset={layout?.sideOffset}
          alignOffset={layout?.alignOffset}
          // 정확히 설명 줄 위에 겹쳐야 해서 화면 끝에서 반대편으로 뒤집지 않는다
          avoidCollisions={false}
          className={OVERLAY_CLASS}
          style={{ width: layout?.width } satisfies CSSProperties}
        >
          {item.description}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
