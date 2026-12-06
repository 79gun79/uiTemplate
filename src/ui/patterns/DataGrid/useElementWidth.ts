import { type RefObject, useEffect, useState } from 'react';

/**
 * 요소의 안쪽 너비(clientWidth — 세로 스크롤바 제외)를 따라간다. 재기 전(SSR·첫 렌더)에는 0.
 * ResizeObserver 가 없는 환경(일부 테스트)에서는 처음 한 번만 잰다.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return width;
}
