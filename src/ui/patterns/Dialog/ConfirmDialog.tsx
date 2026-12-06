'use client';

import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react';

import { Button } from '../../components/Button/Button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  type DialogSize,
  DialogTitle,
  type DialogVariant,
} from './Dialog';

export type ConfirmOptions = {
  title: ReactNode;
  /** 본문. `\n` 은 줄바꿈으로 보인다 */
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 삭제·되돌릴 수 없는 작업<br/>확인 버튼을 위험(destructive) 색으로 */
  danger?: boolean;
};

/** 모양 설정. `useConfirm(appearance)` 에 한 번 주면 그 훅이 띄우는 모든 확인 창에 적용된다 */
export type ConfirmAppearance = {
  /** `default`: 제목·설명 쌓임.<br/>`panel`: 헤더 띠 + 본문 + 푸터 띠. 기본 `default` */
  variant?: DialogVariant;
  /** `default` 변형의 너비 프리셋. 기본 `sm` */
  size?: DialogSize;
  /** 정확한 너비(숫자는 px) */
  width?: number | string;
  /** 버튼 크기. 기본 `md` */
  buttonSize?: ComponentProps<typeof Button>['size'];
};

export type ConfirmDialogProps = ConfirmOptions &
  ConfirmAppearance & {
    open: boolean;
    /** 확인이 아닌 모든 닫힘(취소 버튼·X·Esc·바깥 클릭)에서 `false` 로 호출된다 */
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
  };

/**
 * 브라우저 `window.confirm` 을 대신하는 확인 창. 선언형으로 쓰거나(`open`/`onConfirm`),
 * 대부분은 `useConfirm()` 으로 `await confirm(...)` 한다.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  danger = false,
  variant = 'default',
  size = 'sm',
  width,
  buttonSize = 'md',
}: ConfirmDialogProps) {
  const isPanel = variant === 'panel';
  const actions = (
    <>
      <Button
        variant="outline"
        size={buttonSize}
        type="button"
        onClick={() => onOpenChange(false)}
      >
        {cancelLabel}
      </Button>
      <Button
        variant={danger ? 'destructive' : 'primary'}
        size={buttonSize}
        type="button"
        autoFocus
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
    </>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        variant={variant}
        size={size}
        width={width}
        // 설명이 없으면 Radix 의 "Description 없음" 경고를 끈다(있으면 Radix 가 연결한다)
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        {isPanel ? (
          <>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
            </DialogHeader>
            <DialogBody>
              {description && (
                <DialogDescription className="m-0 px-4 py-4 text-[length:var(--text-body-sm)] leading-relaxed whitespace-pre-line text-[var(--color-text-primary)]">
                  {description}
                </DialogDescription>
              )}
            </DialogBody>
            <DialogFooter>
              <div className="flex justify-end gap-1.5 px-3.5 py-2.5">
                {actions}
              </div>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              {description && (
                <DialogDescription className="whitespace-pre-line">
                  {description}
                </DialogDescription>
              )}
            </DialogHeader>
            <DialogFooter>{actions}</DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

type Pending = { options: ConfirmOptions; resolve: (ok: boolean) => void };

/**
 * `window.confirm` 처럼 쓰는 훅.
 *
 *   const { confirm, confirmDialog } = useConfirm();
 *   const ok = await confirm({ title: '삭제', description: '삭제할까요?', danger: true });
 *   // … 반환된 `confirmDialog` 를 컴포넌트 안에 한 번 렌더한다
 *
 * 확인이면 `true`, 취소·X·Esc·바깥 클릭이면 `false`.
 */
export function useConfirm(appearance: ConfirmAppearance = {}) {
  const [pending, setPending] = useState<Pending | null>(null);
  // 닫힘 애니메이션 중에도 내용이 바뀌지 않도록 마지막 옵션을 들고 있는다
  const lastOptions = useRef<ConfirmOptions | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        lastOptions.current = options;
        setPending({ options, resolve });
      }),
    [],
  );

  const settle = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  const options = pending?.options ?? lastOptions.current;
  const confirmDialog = options ? (
    <ConfirmDialog
      {...options}
      {...appearance}
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) settle(false);
      }}
      onConfirm={() => settle(true)}
    />
  ) : null;

  return { confirm, confirmDialog };
}
