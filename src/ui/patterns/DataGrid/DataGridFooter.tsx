'use client';

import { flexRender, type Table } from '@tanstack/react-table';
import { useContext } from 'react';

import { cn } from '../../utils/cn';
import { resolveAlign } from './dataGridFormat';
import { DataGridGrowContext } from './DataGridGrowContext';
import {
  getColumnMeta,
  getColumnStyle,
  getPinnedEdgeClassName,
} from './dataGridLayout';
import { ALIGN_CLASS } from './dataGridStyles';

/** 컬럼 `footer`로 그리는 합계 행. 세로 스크롤 중에도 아래에 붙어 있다. */
export function DataGridFooter<TData>({
  table,
  cellClassName,
}: {
  table: Table<TData>;
  cellClassName: string;
}) {
  const growWidths = useContext(DataGridGrowContext);
  return (
    <tfoot>
      {table.getFooterGroups().map((footerGroup) => (
        <tr key={footerGroup.id}>
          {footerGroup.headers.map((header) => {
            const { column } = header;
            return (
              <td
                key={header.id}
                colSpan={header.colSpan}
                style={getColumnStyle(column, growWidths[column.id] ?? 0)}
                className={cn(
                  cellClassName,
                  'sticky bottom-0 truncate border-t border-b-0 border-t-[var(--color-border-strong)] bg-[var(--color-bg-muted)] font-semibold text-[var(--color-text-primary)] tabular-nums',
                  column.getIsPinned() ? 'z-30' : 'z-20',
                  ALIGN_CLASS[resolveAlign(getColumnMeta(column))],
                  getPinnedEdgeClassName(column),
                )}
              >
                {header.isPlaceholder
                  ? null
                  : flexRender(column.columnDef.footer, header.getContext())}
              </td>
            );
          })}
        </tr>
      ))}
    </tfoot>
  );
}
