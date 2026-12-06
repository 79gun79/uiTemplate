'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from 'react';

/**
 * 사이드바를 여닫는 버튼이 놓이는 자리.
 * - `'sidebar'`(기본): 사이드바 상단 토글 행 + 모바일 헤더 햄버거 → 드로어.
 * - `'header'`: 헤더의 로고 옆 버튼 하나가 모든 폭에서 메뉴를 여닫는다.
 *   데스크탑은 접기/펼치기, 태블릿은 레일을 제자리에서 넓히고, 모바일은
 *   헤더 아래에 메뉴 카드를 띄운다.
 */
export type SidebarToggleMode = 'sidebar' | 'header';

export type SidebarDisclosure = {
  /** 좁은 폭(데스크탑 미만)에서 메뉴가 열려 있는지. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** 데스크탑에서 사용자가 사이드바를 레일로 접었는지. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggleMode: SidebarToggleMode;
};

const SidebarDisclosureContext = createContext<SidebarDisclosure | null>(null);

function useDisclosureState(toggleMode: SidebarToggleMode): SidebarDisclosure {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return useMemo(
    () => ({ open, setOpen, collapsed, setCollapsed, toggleMode }),
    [open, collapsed, toggleMode],
  );
}

/**
 * 헤더의 햄버거와 사이드바의 드로어가 같은 상태를 보게 묶어준다. `AppShell`이
 * 렌더한다.
 *
 * prop drilling이 아니라 context인 이유: `AppShell`은 헤더·사이드바를 **완성된
 * ReactNode**로 받는다(`header={<AppHeader … />}`). 이미 만들어진 엘리먼트에
 * prop을 끼워 넣으려면 `cloneElement`밖에 없고, 그러면 앱이 헤더를 한 겹만
 * 감싸도(`<div><AppHeader/></div>`) 조용히 깨진다. context는 슬롯 API를
 * 그대로 두면서 두 컴포넌트를 잇는 유일한 방법이다.
 */
export function SidebarDisclosureProvider({
  toggleMode = 'sidebar',
  children,
}: {
  toggleMode?: SidebarToggleMode;
  children: ReactNode;
}) {
  const value = useDisclosureState(toggleMode);

  return (
    <SidebarDisclosureContext.Provider value={value}>
      {children}
    </SidebarDisclosureContext.Provider>
  );
}

/**
 * provider가 없으면 `null`. `AppHeader`가 햄버거를 그릴지 결정하는 데 쓴다 —
 * 열 대상이 없는 버튼은 아예 없는 게 맞다.
 */
export function useOptionalSidebarDisclosure() {
  return useContext(SidebarDisclosureContext);
}

/**
 * provider가 있으면 공유 상태를, 없으면 자기 지역 상태를 쓴다.
 *
 * `AppSidebar`를 `AppShell` 없이 단독으로 써도 태블릿 레일의 펼치기 버튼이
 * 동작해야 하기 때문이다(그 버튼은 사이드바 안에 있어서 지역 상태로 충분하다).
 * 다만 모바일 햄버거는 헤더에 있으므로, **모바일 드로어를 열려면 `AppShell`이
 * 필요하다.** 헤더 버튼도 마찬가지라 단독 사용은 항상 `'sidebar'` 방식이다.
 */
export function useSidebarDisclosure(): SidebarDisclosure {
  const shared = useContext(SidebarDisclosureContext);
  const local = useDisclosureState('sidebar');

  return shared ?? local;
}
