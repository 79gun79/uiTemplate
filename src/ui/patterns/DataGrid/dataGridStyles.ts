import type { DataGridAlign, DataGridDensity } from './DataGrid.types';

export const ALIGN_CLASS: Record<DataGridAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export const JUSTIFY_CLASS: Record<DataGridAlign, string> = {
  left: 'justify-start',
  center: 'justify-center',
  right: 'justify-end',
};

/** 헤더·본문·합계 셀이 공통으로 쓰는 격자선과 밀도. */
const CELL_BASE =
  'border-b border-r border-[var(--color-border-default)] align-middle last:border-r-0';

export const CELL_DENSITY_CLASS: Record<DataGridDensity, string> = {
  dense: `${CELL_BASE} h-7 px-2 text-[11px]`,
  compact: `${CELL_BASE} h-8 px-2.5 text-xs`,
  standard: `${CELL_BASE} h-10 px-3 text-sm`,
};

/** 가상화할 때 행 높이 추정값(px). 실제 높이는 렌더 후 다시 잰다. */
export const ROW_HEIGHT_ESTIMATE: Record<DataGridDensity, number> = {
  dense: 28,
  compact: 32,
  standard: 40,
};
