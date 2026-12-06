'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { Toast, ToastProvider, ToastViewport } from './Toast';
import {
  DEFAULT_TOAST_POSITION,
  getToastSwipeDirection,
  type ToastPosition,
} from './toast-position';
import {
  dismissToast,
  getToasts,
  getToastSession,
  subscribeToasts,
  type ToastEntry,
  type ToastVariant,
} from './toast-store';

/** `loading` 은 결과로 바뀔 때까지 유지되므로 표시 시간 설정 대상이 아니다. */
export type ToasterDuration =
  | number
  | Partial<Record<Exclude<ToastVariant, 'loading'>, number>>;

export type ToasterProps = {
  /**
   * 토스트가 뜨는 위치. 생략하면 `'top-right'`(기존 동작).
   * 스와이프로 닫는 방향도 위치에 맞춰진다(오른쪽 → right, 왼쪽 → left, 가운데 → 위/아래 가장자리 쪽).
   */
  position?: ToastPosition;
  /** 앱별 토스트 영역 너비 등 레이아웃 조정. */
  viewportClassName?: string;
  /**
   * 표시 시간(ms). 숫자는 `loading` 을 뺀 모든 토스트에, 객체는 variant 별로 적용한다(`{ success: 3000 }`).
   * `toast({ duration })` 로 준 값이 항상 우선하고, 생략하면 Radix 기본값(5초)이다.
   */
  duration?: ToasterDuration;
  /**
   * 동시에 보이는 토스트 최대 개수. 넘치면 가장 오래된 것부터 닫는다(`limit={1}` 이면 새 토스트가 이전 것을 대체).
   * `loading` 은 세지도 닫지도 않는다. 생략하면 제한 없음(기존 동작).
   */
  limit?: number;
};

function resolveDuration(entry: ToastEntry, duration?: ToasterDuration) {
  if (entry.duration !== undefined) {
    return entry.duration;
  }
  const variant = entry.variant ?? 'default';
  if (variant === 'loading' || duration === undefined) {
    return undefined;
  }
  return typeof duration === 'number' ? duration : duration[variant];
}

/** `limit` 을 넘어 닫아야 하는 항목의 id — 오래된 순서이고 `loading` 은 제외한다. */
function getOverflowIds(toasts: ToastEntry[], limit?: number) {
  if (limit === undefined) {
    return [];
  }
  const countable = toasts.filter((entry) => entry.variant !== 'loading');
  return countable
    .slice(0, Math.max(0, countable.length - Math.max(0, limit)))
    .map((entry) => entry.id);
}

/** `toast()`로 쌓인 항목을 실제로 그리는 컨테이너. 앱 루트에 한 번만 둔다. */
export function Toaster({
  position = DEFAULT_TOAST_POSITION,
  viewportClassName,
  duration,
  limit,
}: ToasterProps) {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getToasts);
  const session = useSyncExternalStore(
    subscribeToasts,
    getToastSession,
    getToastSession,
  );
  const overflowIds = getOverflowIds(toasts, limit);
  const overflowKey = overflowIds.join('\n');

  useEffect(() => {
    overflowKey.split('\n').filter(Boolean).forEach(dismissToast);
  }, [overflowKey]);

  return (
    // 빈 목록에서 다시 시작할 때마다 새로 마운트 — 남아 있던 Radix 일시정지 상태를 버린다(toast-store session)
    <ToastProvider
      key={session}
      swipeDirection={getToastSwipeDirection(position)}
    >
      {toasts
        .filter((entry) => !overflowIds.includes(entry.id))
        .map((entry) => {
          const { id, revision, ...toastProps } = entry;
          const resolved = resolveDuration(entry, duration);
          return (
            <Toast
              key={`${id}:${revision}`}
              onClose={() => dismissToast(id)}
              {...toastProps}
              // undefined 를 넘기면 loading 의 Infinity 를 덮어쓰므로 값이 있을 때만 준다
              {...(resolved === undefined ? {} : { duration: resolved })}
            />
          );
        })}
      <ToastViewport position={position} className={viewportClassName} />
    </ToastProvider>
  );
}
