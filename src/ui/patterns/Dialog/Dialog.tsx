'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type HTMLAttributes,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { cn } from '../../utils/cn';
import { isEventTargetInToastViewport } from '../../utils/dismissable';
import { useCloseOnBack } from '../../utils/useCloseOnBack';
import { DialogDragContext, useDialogDrag } from './useDialogDrag';
import { useDialogStackLayer, useDialogStackSize } from './useDialogStack';

export type DialogVariant = 'default' | 'panel';
export type DialogSize = 'sm' | 'md' | 'lg' | 'xl';

/** `DialogContent` 의 variant 를 헤더·제목·푸터가 읽어 같은 모양으로 맞춘다 */
const DialogVariantContext = createContext<DialogVariant>('default');

/** `default` 변형의 너비 프리셋. `md` 가 기존 고정값(max-w-lg)이다 */
const SIZE_CLASS: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

/** `Dialog` 의 열림 상태·닫기 함수와 `stackable` 을 `DialogContent` 가 읽는다 */
const DialogRootContext = createContext<{
  open: boolean;
  stackable: boolean;
  setOpen: (open: boolean) => void;
}>({
  open: false,
  stackable: false,
  setOpen: () => undefined,
});

export type DialogProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /**
   * 창 여러 개를 오가며 쓰는 모드.<br/>
   * 다른 창이 떠 있어도 창을 눌러 맨 앞으로 가져와 입력할 수 있다.<br/>
   * 뒤 페이지는 여전히 배경이 막고 스크롤도 잠근다.
   */
  stackable?: boolean;
  /**
   * 브라우저 뒤로가기로 이 창을 닫는다.<br/>
   * 열릴 때 같은 주소로 방문 기록을 한 칸 쌓고, 닫으면 그 칸을 걷어 낸다.<br/>
   */
  closeOnBack?: boolean;
};

export function Dialog({
  stackable = false,
  closeOnBack = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal,
  ...props
}: DialogProps) {
  // 열림 상태를 DialogContent 가 알아야 해서(창 순서 등록) 비제어 모드도 여기서 들고 있는다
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
  const context = useMemo(
    () => ({ open, stackable, setOpen: handleOpenChange }),
    [open, stackable, handleOpenChange],
  );

  return (
    <DialogRootContext.Provider value={context}>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        modal={stackable ? false : modal}
        {...props}
      />
    </DialogRootContext.Provider>
  );
}

export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export type DialogOverlayProps = ComponentProps<typeof DialogPrimitive.Overlay>;

/**
 * `DialogContent`가 이미 이 컴포넌트를 내장해서 렌더한다. 별도로 다시
 * 렌더하면 오버레이가 두 겹으로 겹치니, 커스텀 레이아웃이 필요할 때만 직접
 * 조합해서 쓴다.
 */
export function DialogOverlay({ className, ...props }: DialogOverlayProps) {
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

export type DialogContentProps = ComponentProps<
  typeof DialogPrimitive.Content
> & {
  /**
   * 내부에서 함께 렌더하는 DialogOverlay에 합칠 className — DialogContent는
   * 오버레이를 직접 렌더하지 않아 그 className에 닿을 방법이 없어서 이
   * 통로가 필요하다. z-index 오버라이드(예: Sheet 위에 뜨는 Dialog)뿐
   * 아니라 오버레이 배경색 등 다른 확장에도 그대로 쓸 수 있다.
   * 콘텐츠 자체의 z-index 등은 기존 className prop으로 바로 덮어써도 된다
   * (twMerge가 같은 유틸리티 그룹끼리는 나중 값을 남긴다).
   */
  overlayClassName?: string;
  /**
   * `default`: 패딩이 있는 일반 모달(제목·설명·푸터가 위아래로 쌓임).
   * `panel`: 패딩 없는 틀 — `DialogHeader`(띠) · `DialogBody`(여기만 스크롤) · `DialogFooter`(고정 띠)를
   * 직접 배치하는 업무 화면용 모달. 모바일(<768px)에서는 화면 전체를 쓴다.
   */
  variant?: DialogVariant;
  /** `default` 변형의 너비 프리셋(sm 384 / md 512 / lg 672 / xl 896px). 기본 `md` */
  size?: DialogSize;
  /** 정확한 너비(숫자는 px). 주면 `size` 대신 이 값을 쓴다. `panel` 의 기본은 520px */
  width?: number | string;
  /** 모달 최대 높이(숫자는 px, 문자열은 CSS 값 예: `'90vh'`). `panel` 의 기본은 94vh */
  maxHeight?: number | string;
  /** 오른쪽 위 닫기(X) 버튼을 숨긴다. 닫는 동작을 푸터 버튼으로만 두고 싶을 때 */
  hideClose?: boolean;
  /** 닫기 버튼에 합칠 className(위치·크기 조정) */
  closeClassName?: string;
  /** 어두운 바깥 영역을 눌러 닫기. 기본 true. 입력 중인 폼이 실수로 닫히지 않게 하려면 false */
  closeOnOutsideClick?: boolean;
  /** Esc 로 닫기. 기본 true */
  closeOnEscape?: boolean;
  /**
   * `DialogHeader` 를 잡고 끌어 옮길 수 있다(넓은 화면 ≥768px 에서만, 화면 밖으로는 못 나감).
   * 헤더 안 버튼·입력은 그대로 눌리고, 다시 열면 가운데로 돌아온다. 기본 false
   */
  draggable?: boolean;
};

const toCssLength = (value: number | string) =>
  typeof value === 'number' ? `${value}px` : value;

export function DialogContent({
  className,
  children,
  overlayClassName,
  variant = 'default',
  size = 'md',
  width,
  maxHeight,
  hideClose = false,
  closeClassName,
  closeOnOutsideClick = true,
  closeOnEscape = true,
  draggable = false,
  onOpenAutoFocus,
  onPointerDownOutside,
  onInteractOutside,
  onEscapeKeyDown,
  onPointerDownCapture,
  onFocusCapture,
  style,
  ...props
}: DialogContentProps) {
  const isPanel = variant === 'panel';
  const resolvedWidth = width ?? (isPanel ? 520 : undefined);
  const resolvedMaxHeight = maxHeight ?? (isPanel ? '94vh' : undefined);
  const drag = useDialogDrag(draggable);
  const moved = drag.offset.x !== 0 || drag.offset.y !== 0;
  const { open, stackable, setOpen } = useContext(DialogRootContext);
  // 맨 앞 창이 아닌 다른 창이 Esc 를 받았을 때 대신 불릴 '이 창의 Esc 동작'
  const layer = useDialogStackLayer(stackable && open, () => {
    if (closeOnEscape) setOpen(false);
  });
  const stackSize = useDialogStackSize();
  // 창 순서(z-index): stackable 은 겹친 순서대로 --z-modal 부터 하나씩 올라간다.
  // 일반(modal) 다이얼로그는 stackable 창이 떠 있을 때만 그 위로 올린다 — 없으면 클래스 값 그대로라
  // 기존 화면(z-index 를 className 으로 덮어쓴 곳 포함)은 바뀌지 않는다.
  const layerZIndex = stackable
    ? layer.index >= 0
      ? `calc(var(--z-modal) + ${layer.index})`
      : undefined
    : stackSize > 0
      ? `calc(var(--z-modal) + ${stackSize + 1})`
      : undefined;
  const overlayZIndex =
    !stackable && stackSize > 0
      ? `calc(var(--z-modal) + ${stackSize})`
      : undefined;
  // stackable 은 modal 과 달리 아래 창도 바깥 상호작용을 받는다. 다른 창으로 옮겨 가거나(포커스 포함)
  // 뒤에 깔린 채 바깥이 눌린 것은 닫는 이유가 아니다 — 맨 앞 창이 바깥(배경)을 눌렸을 때만 닫는다.
  const isStackedInteraction = (target: EventTarget | null) =>
    stackable &&
    (!layer.isFront() ||
      (target instanceof Element &&
        target.closest('[role="dialog"]') !== null));
  // 너비·최대 높이는 CSS 변수로 넘기고 클래스가 적용한다. 인라인 maxHeight 를 쓰면 panel 의
  // 모바일 전체 화면(max-md:max-h-full)보다 우선해 94vh 로 잘린 채 가운데 떠 있게 된다
  // (위로 앱 헤더, 아래로 오버레이 띠가 보임).
  const contentStyle: CSSProperties = {
    ...(resolvedWidth !== undefined && {
      '--dialog-w': toCssLength(resolvedWidth),
    }),
    ...(resolvedMaxHeight !== undefined && {
      '--dialog-max-h': toCssLength(resolvedMaxHeight),
    }),
    // 끌어 옮긴 만큼 가운데 정렬(-50%)에 더한다. 옮기지 않았으면 클래스의 translate 그대로
    ...(moved && {
      translate: `calc(-50% + ${drag.offset.x}px) calc(-50% + ${drag.offset.y}px)`,
    }),
    ...(layerZIndex !== undefined && { zIndex: layerZIndex }),
    ...style,
  } as CSSProperties;

  return (
    <DialogPrimitive.Portal>
      {stackable ? (
        // modeless(modal=false)에서는 Radix 가 오버레이를 그리지 않는다 — 뒤 페이지를 막는 배경을 직접 둔다.
        // 창 순서와 무관하게 항상 창들 아래(--z-overlay)라, 앞으로 올라온 창이 다른 창을 덮지 않는다.
        <div
          aria-hidden
          data-dialog-backdrop=""
          className={cn(
            'fixed inset-0 z-[var(--z-overlay)] bg-[var(--color-bg-overlay)]',
            'animate-in fade-in-0',
            overlayClassName,
          )}
        />
      ) : (
        <DialogOverlay
          className={overlayClassName}
          style={
            overlayZIndex !== undefined ? { zIndex: overlayZIndex } : undefined
          }
        />
      )}
      <DialogPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-[var(--z-modal)] -translate-x-1/2 -translate-y-1/2',
          'border border-[var(--color-border-default)] bg-[var(--color-bg-surface)] shadow-lg',
          'flex flex-col',
          'outline-none',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
          isPanel
            ? 'gap-0 overflow-hidden rounded-[var(--radius-md)] p-0 max-md:h-full max-md:max-h-full max-md:w-full max-md:max-w-full max-md:rounded-none'
            : 'gap-4 rounded-[var(--radius-xl)] p-6',
          // 너비: 정확한 값(--dialog-w)이 있으면 그 값, 없으면 default 변형의 프리셋
          resolvedWidth !== undefined
            ? 'w-[var(--dialog-w)] max-w-[calc(100%-2rem)]'
            : ['w-[calc(100%-2rem)]', SIZE_CLASS[size]],
          // 최대 높이: panel 은 모바일에서 화면 전체(max-md:max-h-full 이 이 값보다 뒤에 적용됨)
          resolvedMaxHeight !== undefined && 'max-h-[var(--dialog-max-h)]',
          className,
        )}
        style={contentStyle}
        onOpenAutoFocus={(event) => {
          // 다시 열면 가운데에서 시작
          drag.reset();
          onOpenAutoFocus?.(event);
        }}
        onPointerDownOutside={(event) => {
          if (isEventTargetInToastViewport(event.target)) {
            event.preventDefault();
            return;
          }
          onPointerDownOutside?.(event);
        }}
        onInteractOutside={(event) => {
          if (!closeOnOutsideClick || isStackedInteraction(event.target)) {
            event.preventDefault();
          }
          onInteractOutside?.(event);
        }}
        onEscapeKeyDown={(event) => {
          // stackable: Radix 는 Esc 를 '나중에 열린 창'에 보낸다. 사용자가 앞으로 가져온 창이 따로 있으면
          // 이 창은 닫지 않고 맨 앞 창의 Esc 동작(그 창의 closeOnEscape 를 따름)으로 넘긴다.
          if (stackable && !layer.isFront()) {
            event.preventDefault();
            layer.escapeFront();
            return;
          }
          if (!closeOnEscape) {
            event.preventDefault();
          }
          onEscapeKeyDown?.(event);
        }}
        // stackable: 창 안을 누르거나(포털로 뜬 Select·달력 포함 — React 트리로 올라온다) 포커스가 들어오면 맨 앞으로
        onPointerDownCapture={(event) => {
          if (stackable) layer.bringToFront();
          onPointerDownCapture?.(event);
        }}
        onFocusCapture={(event) => {
          if (stackable) layer.bringToFront();
          onFocusCapture?.(event);
        }}
        {...props}
      >
        <DialogVariantContext.Provider value={variant}>
          <DialogDragContext.Provider
            value={{ enabled: draggable, handleProps: drag.handleProps }}
          >
            {children}
          </DialogDragContext.Provider>
        </DialogVariantContext.Provider>
        {!hideClose && (
          <DialogPrimitive.Close
            aria-label="닫기"
            className={cn(
              'absolute inline-flex h-8 w-8 items-center justify-center',
              isPanel ? 'top-1 right-2' : 'top-4 right-4',
              'rounded-[var(--radius-md)] text-[var(--color-text-secondary)] transition-colors',
              'hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
              'focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none',
              closeClassName,
            )}
          >
            <X className="size-5" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export type DialogHeaderProps = HTMLAttributes<HTMLDivElement>;

export function DialogHeader({
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ...props
}: DialogHeaderProps) {
  const isPanel = useContext(DialogVariantContext) === 'panel';
  // draggable 이면 헤더가 손잡이 — 호출부가 준 포인터 핸들러도 함께 부른다
  const { enabled: draggable, handleProps } = useContext(DialogDragContext);

  return (
    <div
      onPointerDown={(event) => {
        onPointerDown?.(event);
        handleProps.onPointerDown?.(event);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        handleProps.onPointerMove?.(event);
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        handleProps.onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        handleProps.onPointerCancel?.(event);
      }}
      data-dialog-drag-handle={draggable ? '' : undefined}
      className={cn(
        draggable && [
          'md:cursor-move md:select-none',
          // 다른 모달이 위에 떠 있으면 Radix 가 이 다이얼로그에 pointer-events:none 을 걸어 입력을 막는다.
          // 헤더 띠만 다시 살려 아래에 깔린 다이얼로그도 옮길 수 있게 하고, 그때 헤더 안 요소(버튼 등)는
          // 막아 둔다 — 글자 위를 눌러도 헤더가 받아 드래그되고, 버튼은 눌리지 않는다.
          'pointer-events-auto',
          "in-[[role=dialog][style*='pointer-events:_none']]:[&_*]:pointer-events-none",
        ],
        isPanel
          ? // 띠: 제목(왼쪽) + 보조 영역(오른쪽, 닫기 X 자리 pr-12 확보)
            'flex flex-none flex-row items-center justify-between gap-3 border-b border-[var(--color-border-strong)] bg-[var(--color-bg-muted)] py-2.5 pr-12 pl-3.5'
          : 'flex flex-col gap-1.5 text-left',
        className,
      )}
      {...props}
    />
  );
}

export type DialogBodyProps = HTMLAttributes<HTMLDivElement>;

/**
 * 본문. 모달 높이가 넘치면 헤더·푸터는 고정하고 **여기만** 스크롤된다.
 * 스크롤바는 얇게(`scrollbar-thin`, primitives/scrollbar.css) — DataGrid·Table·Sheet 와 같은 모양.
 */
export function DialogBody({ className, ...props }: DialogBodyProps) {
  return (
    <div
      className={cn('scrollbar-thin min-h-0 flex-1 overflow-auto', className)}
      {...props}
    />
  );
}

export type DialogFooterProps = HTMLAttributes<HTMLDivElement>;

export function DialogFooter({ className, ...props }: DialogFooterProps) {
  const isPanel = useContext(DialogVariantContext) === 'panel';

  return (
    <div
      className={cn(
        isPanel
          ? // 고정 띠: 본문 스크롤과 무관하게 항상 보인다. 안쪽 배치(정렬·간격·패딩)는 자식이 정한다
            'flex-none border-t border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)]'
          : 'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  );
}

export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>;

export function DialogTitle({ className, ...props }: DialogTitleProps) {
  const isPanel = useContext(DialogVariantContext) === 'panel';

  return (
    <DialogPrimitive.Title
      className={cn(
        isPanel
          ? 'text-[length:var(--text-body-sm)] font-semibold tracking-tight'
          : 'text-lg font-semibold',
        'text-[var(--color-text-primary)]',
        className,
      )}
      {...props}
    />
  );
}

export type DialogDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;

export function DialogDescription({
  className,
  ...props
}: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cn('text-sm text-[var(--color-text-secondary)]', className)}
      {...props}
    />
  );
}
