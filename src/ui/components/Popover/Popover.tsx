'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import {
  type ComponentProps,
  createContext,
  type Ref,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '../../utils/cn';

/**
 * 바깥 누름 닫기를 Radix 에만 맡기지 않는 이유:
 * Radix Popover(1.1.20~)는 바깥 누름 닫기를 click 까지 미루는데, 그 click 이 모달(Dialog)을 열면
 * 모달이 바깥 포인터를 막는 순간 미뤄 둔 닫기가 취소된다 — 「팝오버를 연 채 [등록] 버튼 → 모달 위에 팝오버가 남음」.
 * 그래서 문서 capture 단계 pointerdown 에서 먼저 닫는다(일반 드롭다운처럼). Radix 기본 닫기(Esc · 포커스 이동)는 그대로.
 */
const FLOATING_LAYER_SELECTOR =
  '[data-radix-popper-content-wrapper], [role="dialog"], [role="alertdialog"]';

type PopoverParts = {
  trigger: RefObject<HTMLElement | null>;
  anchor: RefObject<HTMLElement | null>;
  content: RefObject<HTMLElement | null>;
};

const PopoverPartsContext = createContext<PopoverParts | null>(null);

/** 바깥 누름인가 — 트리거 · 기준 요소 · 내용, 그리고 이 팝오버보다 위에 뜬 다른 상자(안에서 연 목록 · 모달) 안은 바깥이 아니다 */
function isOutside(target: Element, parts: PopoverParts) {
  const own = [
    parts.trigger.current,
    parts.anchor.current,
    parts.content.current,
  ];
  if (own.some((node) => node?.contains(target))) return false;
  const layer = target.closest(FLOATING_LAYER_SELECTOR);
  if (!layer) return true;
  // 이 팝오버가 그 상자 안에 들어 있으면(모달 안의 팝오버 등) 그 상자의 다른 곳은 바깥이다
  const origin = parts.trigger.current ?? parts.anchor.current;
  return Boolean(origin && layer.contains(origin));
}

export type PopoverProps = ComponentProps<typeof PopoverPrimitive.Root>;

export function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: PopoverProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : innerOpen;

  const trigger = useRef<HTMLElement | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const content = useRef<HTMLElement | null>(null);
  const [parts] = useState<PopoverParts>(() => ({ trigger, anchor, content }));

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && isOutside(target, parts)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () =>
      document.removeEventListener('pointerdown', handlePointerDown, true);
  }, [open, parts, setOpen]);

  return (
    <PopoverPartsContext.Provider value={parts}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </PopoverPartsContext.Provider>
  );
}

/** 받은 ref 와 부품 ref 를 함께 채운다 */
function usePartRef<T extends HTMLElement>(
  part: keyof PopoverParts,
  ref: Ref<T> | undefined,
) {
  const parts = useContext(PopoverPartsContext);
  return useCallback(
    (node: T | null) => {
      if (parts) parts[part].current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [parts, part, ref],
  );
}

export type PopoverTriggerProps = ComponentProps<
  typeof PopoverPrimitive.Trigger
>;

export function PopoverTrigger({ ref, ...props }: PopoverTriggerProps) {
  return (
    <PopoverPrimitive.Trigger ref={usePartRef('trigger', ref)} {...props} />
  );
}

export type PopoverAnchorProps = ComponentProps<typeof PopoverPrimitive.Anchor>;

export function PopoverAnchor({ ref, ...props }: PopoverAnchorProps) {
  return <PopoverPrimitive.Anchor ref={usePartRef('anchor', ref)} {...props} />;
}

export const PopoverClose = PopoverPrimitive.Close;

export type PopoverContentProps = ComponentProps<
  typeof PopoverPrimitive.Content
>;

export function PopoverContent({
  className,
  align = 'center',
  sideOffset = 4,
  // 화면 가장자리에서 띄울 여백 — 0(Radix 기본)이면 오른쪽 끝 트리거의 넓은 목록(Combobox listWidth="content")이
  // 화면 끝에 붙어 테두리가 잘려 보인다. 여백만큼 안쪽으로 밀고, available-width 도 그만큼 줄어든다
  collisionPadding = 8,
  ref,
  onInteractOutside,
  ...props
}: PopoverContentProps) {
  const contentRef = usePartRef('content', ref);
  const parts = useContext(PopoverPartsContext);
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={contentRef}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        onInteractOutside={(event) => {
          onInteractOutside?.(event);
          // 기준 요소(Anchor)는 바깥이 아니다 — Radix 는 트리거만 빼 주므로, 검색창 같은 기준을 누를 때마다
          // 닫혔다 다시 열리지 않게 여기서도 뺀다(문서 pointerdown 판정 isOutside 와 같은 기준)
          const target = event.target;
          if (target instanceof Node && parts?.anchor.current?.contains(target))
            event.preventDefault();
        }}
        className={cn(
          'z-[var(--z-popover)] w-72 rounded-[var(--radius-lg)] border p-4 shadow-lg outline-none',
          'border-[var(--color-border-default)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
