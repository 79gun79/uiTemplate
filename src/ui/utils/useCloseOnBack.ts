'use client';

import { useEffect, useId, useRef } from 'react';

/** history.state 안에 쌓아 두는 열린 창 id 목록(아래 → 위) */
const STACK_KEY = '__arcCloseOnBack';
/** 닫기를 막는 창이면 뒤로가기로 걷힌 칸을 이만큼 기다렸다가 다시 쌓는다(부모가 닫기를 무시했는지 보려고) */
const BLOCKED_CHECK_MS = 50;

const readStack = (): string[] => {
  const v = (window.history.state as Record<string, unknown> | null)?.[
    STACK_KEY
  ];
  return Array.isArray(v) ? (v as string[]) : [];
};

const pushEntry = (id: string) => {
  window.history.pushState(
    { ...window.history.state, [STACK_KEY]: [...readStack(), id] },
    '',
    window.location.href,
  );
};

// 같은 틱에 여러 창이 닫히면(확인 창 + 그 아래 창) 위에서부터 이어진 만큼 한 번에 되돌린다.
// history.back()을 연달아 부르면 브라우저가 하나로 합칠 수 있어서다.
const closing = new Set<string>();
const flushClosing = () => {
  const stack = readStack();
  let n = 0;
  while (n < stack.length && closing.has(stack[stack.length - 1 - n])) n += 1;
  closing.clear();
  if (n > 0) window.history.go(-n);
};
const scheduleRemove = (id: string) => {
  if (closing.size === 0) queueMicrotask(flushClosing);
  closing.add(id);
};

/**
 * 열린 창(모달·시트)을 방문 기록 한 칸으로 다뤄 **브라우저 뒤로가기 = 창 닫기**가 되게 한다(뒤 화면은 그대로).
 *
 * - 열리면 같은 주소로 기록을 한 칸 쌓는다(history.state 의 다른 값 — Next 라우터 정보 등 — 은 그대로 둔다).
 * - 뒤로가기로 그 칸이 걷히면 requestClose. 부모가 닫기를 무시하면(작업 중 등) 칸을 다시 쌓고 열린 채로 둔다.
 * - ✕·Esc·바깥 클릭·부모가 닫으면 쌓았던 칸을 걷어 낸다 — 닫은 뒤 뒤로가기가 한 번 헛돌지 않게.
 * - 창 위에 창(확인 창 등)이 떠 있으면 뒤로가기는 맨 위 것만 닫는다.
 * - 열린 채로 화면에서 빠져도(부모가 조건부 렌더로 뺀 경우) 칸을 걷어 낸다.
 *
 * 주의: 닫으면서 다른 페이지로 이동하는 창에는 켜지 않는다 — 칸을 걷어 내는 되돌리기가 이동과 겹친다.
 */
export function useCloseOnBack({
  open,
  enabled,
  requestClose,
}: {
  open: boolean;
  enabled: boolean;
  requestClose: () => void;
}) {
  const id = useId();
  const latest = useRef({ open, enabled, requestClose });
  useEffect(() => {
    latest.current = { open, enabled, requestClose };
  });

  const wasOpen = useRef(false);
  useEffect(() => {
    const before = wasOpen.current;
    wasOpen.current = open;
    if (!enabled) return;
    if (open && !readStack().includes(id)) pushEntry(id);
    else if (!open && before && readStack().includes(id)) scheduleRemove(id);
  }, [open, enabled, id]);

  // 열린 채로 화면에서 빠지면(부모가 `cond && <Dialog open>`으로 창을 통째로 뺀 경우) 쌓았던 칸을 걷어 낸다 —
  // 남겨 두면 다음 뒤로가기(또는 그 아래 창의 닫기 되돌리기)가 이 헛칸에 걸려 한 번 더 눌러야 한다.
  // 개발 모드 StrictMode 는 마운트 → 정리 → 다시 마운트를 하므로 한 틱 미뤄 「정말 빠졌는지」 확인한다.
  // 다른 페이지로 이동하며 빠진 경우는 새 칸에 이 id 가 없어 건드리지 않는다.
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      const { enabled: on } = latest.current;
      const openAtUnmount = wasOpen.current;
      setTimeout(() => {
        if (!alive.current && on && openAtUnmount && readStack().includes(id))
          scheduleRemove(id);
      }, 0);
    };
  }, [id]);

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onPop = () => {
      const s = latest.current;
      if (!s.open || readStack().includes(id)) return;
      s.requestClose();
      clearTimeout(timer);
      timer = setTimeout(() => {
        // 아직 열려 있으면 부모가 닫기를 막은 것 — 뒤로가기는 취소할 수 없으니 칸을 되살린다
        if (latest.current.open && !readStack().includes(id)) pushEntry(id);
      }, BLOCKED_CHECK_MS);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      clearTimeout(timer);
    };
  }, [enabled, id]);
}
