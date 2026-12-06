import { createContext, useContext } from 'react';

/**
 * 그리드가 컬럼 너비 합보다 넓을 때 컬럼별로 더할 폭(px) — DataGrid 가 계산해 헤더·본문·합계 셀에 나눠 준다.
 * (getGrowWidths 참고) 비어 있으면 더하지 않는다.
 */
export const DataGridGrowContext = createContext<Record<string, number>>({});

export function useGrowWidth(columnId: string): number {
  return useContext(DataGridGrowContext)[columnId] ?? 0;
}
