'use client';

import type { ColumnDef } from '@tanstack/react-table';

import {
  Checkbox,
  type CheckboxProps,
} from '../../../components/Checkbox/Checkbox';

export const SELECTION_COLUMN_ID = 'select';

/**
 * 행 선택을 켰을 때(`enableRowSelection`) 컬럼 배열 맨 앞에 자동으로
 * 끼워 넣는 체크박스 컬럼. 정렬 대상이 아니므로 `enableSorting: false`.
 * `size`는 고정 너비 레이아웃(DataGrid)에서만 쓰인다.
 */
export function createSelectionColumn<TData>(
  checkboxSize: CheckboxProps['size'],
): ColumnDef<TData, unknown> {
  return {
    id: SELECTION_COLUMN_ID,
    size: 40,
    header: ({ table }) => (
      <Checkbox
        size={checkboxSize}
        checked={
          table.getIsAllPageRowsSelected()
            ? true
            : table.getIsSomePageRowsSelected()
              ? 'indeterminate'
              : false
        }
        onCheckedChange={(checked) =>
          table.toggleAllPageRowsSelected(checked === true)
        }
        aria-label="전체 행 선택"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        size={checkboxSize}
        checked={row.getIsSelected()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        aria-label="행 선택"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
  };
}
