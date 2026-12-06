'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { Maximize2, Minimize2, X } from 'lucide-react';
import type { ComponentProps, CSSProperties, HTMLAttributes } from 'react';
import { useCallback, useState } from 'react';

import { cn } from '../../utils/cn';
import { isEventTargetInToastViewport } from '../../utils/dismissable';
import { useCloseOnBack } from '../../utils/useCloseOnBack';
import { SheetResizeHandle } from './SheetResizeHandle';
import { sheetMaxWidth, useSheetWidth } from './useSheetWidth';

export type SheetProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /** 브라우저 뒤로가기로 이 시트를 닫는다(뒤 화면은 그대로) — Dialog 의 closeOnBack 과 같다. 기본 false */
  closeOnBack?: boolean;
};

export function Sheet({
  closeOnBack = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: SheetProps) {
  // 뒤로가기 닫기가 열림 상태를 알아야 해서 비제어 모드도 여기서 들고 있는다(Dialog 와 같은 방식)
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  useCloseOnBack({
    open,
    enabled: closeOnBack,
    requestClose: () => handleOpenChange(false),
  });
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={handleOpenChange}
      {...props}
    />
  );
}
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export type SheetOverlayProps = ComponentProps<typeof DialogPrimitive.Overlay>;

/**
 * `SheetContent`가 이미 이 컴포넌트를 내장해서 렌더한다 (Dialog와 동일한
 * 이유로, 별도로 다시 렌더하면 오버레이가 이중으로 겹친다).
 */
export function SheetOverlay({ className, ...props }: SheetOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        'fixed inset-0 z-[var(--z-overlay)] bg-[var(--color-bg-overlay)]',
        'data-[state=open]:animate-in data-[state=open]:fade-in-0',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
        className,
      )}
      {...props}
    />
  );
}

export const sheetContentVariants = cva(
  [
    'fixed z-[var(--z-modal)] flex flex-col gap-4',
    'border-[var(--color-border-default)] bg-[var(--color-bg-surface)] p-6 shadow-lg',
    'outline-none',
    // 콘텐츠가 패널보다 길면 기본으로 세로 스크롤한다. 헤더·바닥을 고정하고
    // 중간 영역만 스크롤해야 하는 화면은 이 클래스를 overflow-hidden으로
    // 덮어쓰고, 그 안의 스크롤 영역에 직접 overflow-y-auto를 준다
    // (AppSidebar가 이 패턴이다).
    'scrollbar-thin overflow-y-auto',
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
  ].join(' '),
  {
    variants: {
      side: {
        right: [
          'inset-y-0 right-0 h-full w-full max-w-sm border-l md:max-w-md lg:max-w-lg',
          'data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right',
        ].join(' '),
        left: [
          'inset-y-0 left-0 h-full w-full max-w-sm border-r md:max-w-md lg:max-w-lg',
          'data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left',
        ].join(' '),
        top: [
          'inset-x-0 top-0 max-h-[80vh] w-full border-b',
          'data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top',
        ].join(' '),
        bottom: [
          'inset-x-0 bottom-0 max-h-[80vh] w-full border-t',
          'data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom',
        ].join(' '),
      },
    },
    defaultVariants: {
      side: 'right',
    },
  },
);

export type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof sheetContentVariants> & {
    /**
     * 내부에서 함께 렌더하는 SheetOverlay에 합칠 className — SheetContent는
     * 오버레이를 직접 렌더하지 않아 그 className에 닿을 방법이 없어서 이
     * 통로가 필요하다. z-index 오버라이드(예: 이 Sheet 위에 다른 Sheet나
     * Dialog가 뜨는 경우)뿐 아니라 오버레이 배경색 등 다른 확장에도 그대로
     * 쓸 수 있다. 콘텐츠 자체의 z-index 등은 기존 className prop으로 바로
     * 덮어써도 된다(twMerge가 같은 유틸리티 그룹끼리는 나중 값을 남긴다).
     */
    overlayClassName?: string;
    /**
     * 오른쪽 위 닫기(X) 버튼을 숨긴다. 헤더에 색 배경을 깔아 버튼 색을 배경에
     * 맞춰야 하는 화면은 숨기고 SheetClose 를 헤더 안에 직접 둔다.
     */
    hideClose?: boolean;
    /**
     * 좌우 Sheet의 안쪽 가장자리를 끌어 너비를 바꾼다(노션 사이드 피크처럼). 더블클릭하면
     * 기본 너비로, 손잡이에 포커스 후 ←/→로도 조절한다. 좁은 화면(md 미만)에서는 꺼진다.
     */
    resizable?: boolean;
    /** 닫기 옆에 「넓게 보기」 버튼을 둬 거의 전체 화면 너비로 펼치고 되돌린다. 좌우 Sheet·md 이상만. */
    expandable?: boolean;
    /** 조절할 때의 기본 너비(px, 기본 512 — 기존 lg 너비와 같다). */
    defaultWidth?: number;
    /** 드래그 최소 너비(px, 기본 320). */
    minWidth?: number;
    /** 드래그 최대 너비(px). 생략하면 화면 너비의 90%. */
    maxWidth?: number;
    /** 주면 마지막 너비를 localStorage의 이 키에 기억해 다음에 열 때도 그 너비로 연다. */
    storageKey?: string;
  };

const DEFAULT_SHEET_WIDTH = 512;
const DEFAULT_SHEET_MIN_WIDTH = 320;
/** 넓게 보기 너비 — 양옆으로 2rem씩 뒤 화면이 보이게 남긴다. */
const EXPANDED_SHEET_WIDTH = 'calc(100vw - 4rem)';

// 너비를 조절할 때: md 이상에서 --sheet-width로 너비를 정하고, 기존 화면별 max-w 대신 화면 90%로 막는다.
// (90vw는 useSheetWidth의 SHEET_MAX_VIEWPORT_RATIO와 같은 값) 좁은 화면은 기존 꽉 찬 너비 그대로.
const SIZABLE_CLASS =
  'md:w-[var(--sheet-width)] md:max-w-[90vw] lg:max-w-[90vw]';
const EXPANDED_CLASS =
  'md:max-w-[calc(100vw-4rem)] lg:max-w-[calc(100vw-4rem)]';
// 넓게 보기 전환은 부드럽게, 드래그 중에는 손잡이가 포인터를 바로 따라오게 끈다
const WIDTH_TRANSITION_CLASS =
  'md:transition-[width] md:duration-200 md:ease-out';

const ICON_BUTTON_CLASS = cn(
  'absolute top-4 inline-flex h-8 w-8 items-center justify-center',
  'rounded-[var(--radius-md)] text-[var(--color-text-secondary)] transition-colors',
  'hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
  'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none',
);

export function SheetContent({
  className,
  children,
  side = 'right',
  overlayClassName,
  hideClose = false,
  resizable = false,
  expandable = false,
  defaultWidth = DEFAULT_SHEET_WIDTH,
  minWidth = DEFAULT_SHEET_MIN_WIDTH,
  maxWidth,
  storageKey,
  onPointerDownOutside,
  onScroll,
  style,
  ...props
}: SheetContentProps) {
  const horizontal = side === 'left' || side === 'right';
  const canResize = horizontal && resizable;
  const canExpand = horizontal && expandable;
  const sizable = canResize || canExpand;

  const sheetWidth = useSheetWidth({
    defaultWidth,
    minWidth,
    maxWidth,
    storageKey,
  });
  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const sizeStyle: CSSProperties | undefined = sizable
    ? ({
        '--sheet-width': expanded
          ? EXPANDED_SHEET_WIDTH
          : `${sheetWidth.width}px`,
      } as CSSProperties)
    : undefined;

  return (
    <DialogPrimitive.Portal>
      <SheetOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        className={cn(
          sheetContentVariants({ side }),
          sizable && [
            SIZABLE_CLASS,
            expanded && EXPANDED_CLASS,
            !dragging && WIDTH_TRANSITION_CLASS,
          ],
          className,
        )}
        style={sizeStyle ? { ...sizeStyle, ...style } : style}
        onScroll={(event) => {
          // 손잡이가 본문과 함께 스크롤돼 사라지지 않게 스크롤 위치를 넘겨 준다(리렌더 없이)
          if (canResize) {
            event.currentTarget.style.setProperty(
              '--sheet-scroll',
              `${event.currentTarget.scrollTop}px`,
            );
          }
          onScroll?.(event);
        }}
        onPointerDownOutside={(event) => {
          if (isEventTargetInToastViewport(event.target)) {
            event.preventDefault();
            return;
          }
          onPointerDownOutside?.(event);
        }}
        {...props}
      >
        {canResize && (
          <SheetResizeHandle
            side={side as 'left' | 'right'}
            width={sheetWidth.width}
            minWidth={minWidth}
            maxWidth={sheetMaxWidth(maxWidth)}
            onResize={sheetWidth.resize}
            onCommit={sheetWidth.commit}
            onReset={() => {
              setExpanded(false);
              sheetWidth.reset();
            }}
            // 넓게 보기 중에 손잡이를 잡으면 넓게 보기를 풀고 지금 너비에서 이어 조절한다
            onDragStart={() => setExpanded(false)}
            onDraggingChange={setDragging}
          />
        )}
        {children}
        {canExpand && (
          <button
            type="button"
            aria-label={expanded ? '원래 너비로' : '넓게 보기'}
            aria-pressed={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className={cn(
              ICON_BUTTON_CLASS,
              'hidden md:inline-flex',
              hideClose ? 'right-4' : 'right-14',
            )}
          >
            {expanded ? (
              <Minimize2 className="size-4" />
            ) : (
              <Maximize2 className="size-4" />
            )}
          </button>
        )}
        {!hideClose && (
          <DialogPrimitive.Close
            aria-label="닫기"
            className={cn(ICON_BUTTON_CLASS, 'right-4')}
          >
            <X className="size-5" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export type SheetHeaderProps = HTMLAttributes<HTMLDivElement>;

export function SheetHeader({ className, ...props }: SheetHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-1.5 text-left', className)}
      {...props}
    />
  );
}

export type SheetFooterProps = HTMLAttributes<HTMLDivElement>;

/**
 * `mt-auto`로 패널 하단에 고정한다 — Dialog의 DialogFooter와 달리, 본문
 * 길이가 패널 높이보다 짧을 때도 액션 버튼이 항상 바닥에 붙어 있어야
 * 하는 사이드 패널 특유의 레이아웃이기 때문이다.
 */
export function SheetFooter({ className, ...props }: SheetFooterProps) {
  return (
    <div
      className={cn(
        'mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export type SheetTitleProps = ComponentProps<typeof DialogPrimitive.Title>;

export function SheetTitle({ className, ...props }: SheetTitleProps) {
  return (
    <DialogPrimitive.Title
      className={cn(
        'text-lg font-semibold text-[var(--color-text-primary)]',
        className,
      )}
      {...props}
    />
  );
}

export type SheetDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;

export function SheetDescription({
  className,
  ...props
}: SheetDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('text-sm text-[var(--color-text-secondary)]', className)}
      {...props}
    />
  );
}
