import type { ToastProviderProps } from '@radix-ui/react-toast';

export const TOAST_POSITIONS = [
  'top-right',
  'top-left',
  'top-center',
  'bottom-right',
  'bottom-left',
  'bottom-center',
] as const;

/** 토스트가 뜨는 화면 모서리/가장자리. 기본값은 `'top-right'`. */
export type ToastPosition = (typeof TOAST_POSITIONS)[number];

export type ToastSwipeDirection = NonNullable<
  ToastProviderProps['swipeDirection']
>;

export const DEFAULT_TOAST_POSITION: ToastPosition = 'top-right';

/**
 * Viewport 고정 위치 클래스. Tailwind 가 CSS 를 만들 수 있게 리터럴로 적는다.
 * `top-right` 는 기존 `fixed top-0 right-0` 과 같다.
 */
export const TOAST_POSITION_CLASS: Record<ToastPosition, string> = {
  'top-right': 'top-0 right-0',
  'top-left': 'top-0 left-0',
  'top-center': 'top-0 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2',
};

const SWIPE_DIRECTION: Record<ToastPosition, ToastSwipeDirection> = {
  'top-right': 'right',
  'top-left': 'left',
  'top-center': 'up',
  'bottom-right': 'right',
  'bottom-left': 'left',
  'bottom-center': 'down',
};

/**
 * 위치에 맞는 스와이프(닫기) 방향 — 가장 가까운 화면 가장자리 쪽으로 밀어서 닫는다.
 * `Toaster` 를 쓰지 않고 직접 조합할 때 `<ToastProvider swipeDirection={...}>` 에 넘긴다.
 */
export function getToastSwipeDirection(
  position: ToastPosition = DEFAULT_TOAST_POSITION,
): ToastSwipeDirection {
  return SWIPE_DIRECTION[position];
}

export function getToastSide(position: ToastPosition): 'top' | 'bottom' {
  return position.startsWith('bottom') ? 'bottom' : 'top';
}
