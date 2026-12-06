'use client';

import { useCallback, useSyncExternalStore } from 'react';

import { SHELL_BREAKPOINTS } from './shared';

const DESKTOP_QUERY = `(min-width: ${SHELL_BREAKPOINTS.desktop}px)`;
const MOBILE_QUERY = `(max-width: ${SHELL_BREAKPOINTS.tablet - 0.02}px)`;

const getServerSnapshot = () => false;

/**
 * 클라이언트에서 처음 마운트될 때(로그인 확인 뒤 셸이 그려질 때 등)는 첫 렌더부터 실제 값을 읽는다.
 * effect 로 뒤늦게 맞추면 데스크탑에서도 한 프레임은 레일 폭으로 그려졌다가 펼쳐지는 애니메이션이 보인다.
 * SSR hydration 에서는 서버 값(false)으로 맞춘 뒤 곧바로 다시 렌더한다.
 */
function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );
  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * 지금 데스크탑 폭인지. Tailwind `lg:`와 같은 기준점(`SHELL_BREAKPOINTS`)을 쓴다.
 *
 * 셸의 반응형은 되도록 CSS만으로 처리한다 — SSR에서 깜빡임이 없기 때문이다.
 * 모바일 드로어는 그 원칙의 **예외**다. Radix Dialog는 열려 있는 동안 body
 * 스크롤을 잠그고 포커스를 가두므로, `lg:hidden`으로 "보이지만 않게" 하면
 * 태블릿에서 드로어를 열어둔 채 데스크탑으로 리사이즈했을 때 보이지 않는
 * 모달이 화면을 붙잡는다. 감추는 것으로는 안 되고 언마운트해야 한다.
 *
 * SSR hydration 첫 렌더는 `false`(데스크탑 아님)다. 닫힌 드로어는 DOM에 아무것도
 * 남기지 않으므로 그 시점에 값이 뒤집혀도 눈에 보이는 변화가 없다 — SSR 되는 화면에서
 * 이 훅을 레이아웃 자체에 쓰면 안 되는 이유이기도 하다.
 */
export function useIsDesktop() {
  return useMediaQuery(DESKTOP_QUERY);
}

/**
 * 지금 모바일 폭(태블릿 기준점 미만)인지. `md:`의 반대 구간이다.
 * hydration 첫 렌더는 `false`라서 `useIsDesktop`과 같은 제약이 붙는다 — 닫힌 상태에서
 * DOM이 비는 오버레이를 여닫는 데만 쓴다.
 */
export function useIsMobile() {
  return useMediaQuery(MOBILE_QUERY);
}
