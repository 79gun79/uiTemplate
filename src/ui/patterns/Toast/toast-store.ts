import type { ReactNode } from 'react';

export type ToastVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'error'
  | 'loading';

export type ToastOptions = {
  /**
   * 같은 id 로 다시 `toast()` 를 부르면 새 항목을 쌓지 않고 그 자리에서 교체한다
   * (`loading → success` 처럼 진행 안내를 결과로 바꿀 때). 교체되면 표시 시간이 처음부터 다시 흐른다.
   */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  action?: ReactNode;
  duration?: number;
};

/** `revision` 은 같은 id 로 교체될 때마다 늘어난다 — 표시 시간을 다시 시작하는 데 쓴다 */
export type ToastEntry = Omit<ToastOptions, 'id'> & {
  id: string;
  revision: number;
};

type Listener = () => void;

let toasts: ToastEntry[] = [];
const listeners = new Set<Listener>();
let idCounter = 0;
/**
 * 빈 목록에 첫 토스트가 들어올 때마다 늘어난다. Toaster 가 이 값으로 Radix Provider 를 새로 마운트해
 * 「일시정지」 상태를 초기화한다 — 토스트 위에 마우스가 있는 채로(또는 창 전환 중) 마지막 토스트가 닫히면
 * Radix 가 리스너를 먼저 떼어 재개 이벤트를 못 받고, 이후 모든 토스트의 자동 닫힘 타이머가 시작되지 않는다.
 */
let session = 0;

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeToasts(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToasts() {
  return toasts;
}

export function getToastSession() {
  return session;
}

export function dismissToast(id: string) {
  toasts = toasts.filter((entry) => entry.id !== id);
  emit();
}

export function toast({ id: requestedId, ...options }: ToastOptions) {
  const id = requestedId ?? `toast-${++idCounter}`;
  const existing = toasts.find((entry) => entry.id === id);
  if (toasts.length === 0) {
    session += 1;
  }
  toasts = existing
    ? toasts.map((entry) =>
        entry.id === id
          ? { ...options, id, revision: entry.revision + 1 }
          : entry,
      )
    : [...toasts, { ...options, id, revision: 0 }];
  emit();
  return id;
}
