'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ComponentProps, PointerEvent as ReactPointerEvent } from 'react';
import { createContext, useContext, useRef, useState } from 'react';

import { cn } from '../../utils/cn';

/**
 * 앱 루트에 한 번 감싸면 여러 Tooltip이 delayDuration/skipDelayDuration을
 * 공유한다 (생략해도 각 Tooltip이 Radix 기본값으로 개별 동작한다).
 */
export const TooltipProvider = TooltipPrimitive.Provider;

/** `openOnTap` 툴팁의 열림 상태 — 트리거가 터치 탭으로 열고 닫는다 */
const TapContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root> & {
  /**
   * 터치 · 펜으로 트리거를 탭하면 열고, 다시 탭하거나 바깥을 탭하면 닫는다.
   * 태블릿처럼 호버가 없는 기기에서도 내용을 볼 수 있어야 하는 **정보용** 툴팁
   * (도움말 ⓘ, 말줄임된 전체 글자 등)에 켠다. 마우스 · 키보드 동작은 그대로다.
   *
   * 트리거가 이동 · 실행 버튼이면 켜지 않는다 — 터치 탭이 툴팁만 열고 원래
   * 동작(클릭)을 막기 때문이다.
   */
  openOnTap?: boolean;
};

export function Tooltip({
  openOnTap = false,
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...props
}: TooltipProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);

  if (!openOnTap) {
    return (
      <TooltipPrimitive.Root
        open={openProp}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        {...props}
      />
    );
  }

  const open = openProp ?? innerOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };
  return (
    <TapContext.Provider value={{ open, setOpen }}>
      <TooltipPrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </TapContext.Provider>
  );
}

function isTouchLike(event: ReactPointerEvent) {
  return event.pointerType === 'touch' || event.pointerType === 'pen';
}

export function TooltipTrigger({
  onPointerDown,
  onClick,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const tap = useContext(TapContext);
  /** 터치로 누르기 시작했을 때의 열림 상태 — 탭 사이에 포커스로 열려도 누르기 전 기준으로 뒤집는다 */
  const tapStart = useRef<boolean | null>(null);

  if (!tap) {
    return (
      <TooltipPrimitive.Trigger
        onPointerDown={onPointerDown}
        onClick={onClick}
        {...props}
      />
    );
  }

  return (
    <TooltipPrimitive.Trigger
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || !isTouchLike(event)) {
          tapStart.current = null;
          return;
        }
        // 누르기 전 열림 상태만 기억한다(Radix 가 누를 때 닫아도 이 값 기준으로 뒤집는다).
        // 여기서 preventDefault 하면 WebKit(아이패드 사파리)이 뒤따르는 click 을 보내지 않는다.
        tapStart.current = tap.open;
      }}
      onClick={(event) => {
        onClick?.(event);
        const startedOpen = tapStart.current;
        tapStart.current = null;
        if (event.defaultPrevented || startedOpen === null) return;
        // Radix 기본 처리(클릭하면 닫기)를 건너뛰고 탭으로 열고 닫는다
        event.preventDefault();
        tap.setOpen(!startedOpen);
      }}
    />
  );
}

export type TooltipContentProps = ComponentProps<
  typeof TooltipPrimitive.Content
> & {
  /** 툴팁 배경색을 덮어씁니다. 지정 시 화살표 색도 함께 바뀝니다. */
  backgroundColor?: string;
  /** 툴팁 글자색을 덮어씁니다. */
  color?: string;
};

export function TooltipContent({
  className,
  sideOffset = 4,
  children,
  backgroundColor,
  color,
  style,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-[var(--z-tooltip)] max-w-[220px] rounded-[var(--radius-md)] px-2.5 py-1.5 shadow-md outline-none',
          'text-[length:var(--text-body-sm)] leading-[1.4]',
          'bg-[var(--color-bg-inverse)] text-[var(--color-text-inverse)]',
          className,
        )}
        style={{ ...style, backgroundColor, color }}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          className="fill-[var(--color-bg-inverse)]"
          style={backgroundColor ? { fill: backgroundColor } : undefined}
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}
