'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from 'react';

/**
 * `stackable` 다이얼로그(창 여러 개를 오가며 쓰는 modeless 모드)의 앞뒤 순서.
 *
 * 다이얼로그들은 서로 다른 컴포넌트에서 따로 열리므로 공통 부모 Context 로 묶을 수 없어,
 * 모듈 전역 목록 하나를 `useSyncExternalStore` 로 구독한다. 목록의 뒤쪽일수록 앞에 뜬다.
 * 열려 있는 창이 하나라도 있으면 뒤 페이지 스크롤을 잠근다(modal 모드에서는 Radix 가 하던 일).
 */

type Stack = readonly string[];

const EMPTY: Stack = [];
let stack: Stack = EMPTY;
const listeners = new Set<() => void>();
/** 창별 'Esc 로 닫기' 동작 — 맨 앞 창이 Esc 를 받지 못할 때 대신 부른다 */
const escapeHandlers = new Map<string, () => void>();
let savedBodyOverflow: string | null = null;

function lockBodyScroll(locked: boolean) {
  if (typeof document === 'undefined') return;
  const { style } = document.body;
  if (locked && savedBodyOverflow === null) {
    savedBodyOverflow = style.overflow;
    style.overflow = 'hidden';
  } else if (!locked && savedBodyOverflow !== null) {
    style.overflow = savedBodyOverflow;
    savedBodyOverflow = null;
  }
}

function setStack(next: Stack) {
  if (next === stack) return;
  stack = next;
  lockBodyScroll(next.length > 0);
  listeners.forEach((listener) => listener());
}

const push = (id: string) =>
  setStack([...stack.filter((item) => item !== id), id]);
const remove = (id: string) =>
  setStack(stack.includes(id) ? stack.filter((item) => item !== id) : stack);
const raise = (id: string) => {
  // 이미 맨 앞이면 다시 그리지 않는다(누를 때마다 불리므로)
  if (stack[stack.length - 1] === id || !stack.includes(id)) return;
  push(id);
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const getSnapshot = () => stack;
const getServerSnapshot = () => EMPTY;

const useStack = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

/**
 * stackable 다이얼로그 한 장의 자리. `active`(열림) 동안 목록에 올라가고, `raise` 로 맨 앞으로 온다.
 * `index` 는 0(맨 뒤)부터 — 목록에 없으면 -1.
 * `onEscape` 는 이 창이 맨 앞일 때 Esc 로 할 일(닫기). Radix 는 Esc 를 '나중에 열린 창'에 보내므로,
 * 그 창이 맨 앞이 아니면 `escapeFront()` 로 맨 앞 창의 이 동작을 대신 부른다.
 */
export function useDialogStackLayer(active: boolean, onEscape?: () => void) {
  const id = useId();
  const current = useStack();
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  });

  useEffect(() => {
    if (!active) return;
    push(id);
    escapeHandlers.set(id, () => onEscapeRef.current?.());
    return () => {
      escapeHandlers.delete(id);
      remove(id);
    };
  }, [active, id]);

  const bringToFront = useCallback(() => raise(id), [id]);
  // 이벤트 시점의 최신 순서를 본다(렌더 때 값은 직전 클릭으로 바뀌었을 수 있다)
  const isFront = useCallback(() => stack[stack.length - 1] === id, [id]);

  const escapeFront = useCallback(() => {
    const frontId = stack[stack.length - 1];
    if (frontId) escapeHandlers.get(frontId)?.();
  }, []);

  return { index: current.indexOf(id), bringToFront, isFront, escapeFront };
}

/** 지금 열려 있는 stackable 다이얼로그 수 — 일반(modal) 다이얼로그가 그 위로 뜨는 데 쓴다 */
export function useDialogStackSize() {
  return useStack().length;
}
