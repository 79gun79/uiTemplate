'use client';

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Column, Table } from '@tanstack/react-table';
import { Columns3, GripVertical } from 'lucide-react';

import { Button } from '../../components/Button/Button';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../components/Popover/Popover';
import { cn } from '../../utils/cn';
import type { DataGridDensity } from './DataGrid.types';
import { getColumnLabel } from './dataGridLayout';

type PinGroup = 'left' | 'center' | 'right';

const GROUP_LABEL: Record<PinGroup, string> = {
  left: '왼쪽 고정',
  center: '스크롤',
  right: '오른쪽 고정',
};
const GROUP_ORDER: PinGroup[] = ['left', 'center', 'right'];

/** 행 밀도 선택지 — 촘촘 28px · 보통 32px · 넓게 */
const DENSITY_OPTIONS: Array<{ value: DataGridDensity; label: string }> = [
  { value: 'dense', label: '촘촘' },
  { value: 'compact', label: '보통' },
  { value: 'standard', label: '넓게' },
];

type DataGridColumnSettingsProps<TData> = {
  table: Table<TData>;
  /** 체크박스 컬럼을 뺀, 지금 순서대로의 컬럼 id. */
  columnOrder: string[];
  onReset: () => void;
  /** 컬럼 표시 · 순서 목록을 보일지(`enableColumnSettings`). 기본 true */
  showColumns?: boolean;
  /** 주면 행 밀도 선택을 보인다(`enableDensitySettings`) — 지금 적용 중인 밀도 */
  density?: DataGridDensity;
  onDensityChange?: (density: DataGridDensity) => void;
};

/**
 * 툴바의 "컬럼 설정" 버튼과 패널. `density` 를 주면 패널 위에 행 밀도 선택(촘촘 · 보통 · 넓게)이 붙는다. 고정 컬럼은 화면에서도 같은 쪽에 모여
 * 있으므로, 순서 변경도 고정 구역(왼쪽·스크롤·오른쪽) 안에서만 허용한다.
 */
export function DataGridColumnSettings<TData>({
  table,
  columnOrder,
  onReset,
  showColumns = true,
  density,
  onDensityChange,
}: DataGridColumnSettingsProps<TData>) {
  const columns = columnOrder
    .map((id) => table.getColumn(id))
    .filter((column): column is Column<TData, unknown> => column !== undefined);

  const groups = GROUP_ORDER.map((group) => ({
    group,
    columns: columns.filter(
      (column) => (column.getIsPinned() || 'center') === group,
    ),
  })).filter(({ columns: groupColumns }) => groupColumns.length > 0);

  const handleGroupReorder = (group: PinGroup, nextIds: string[]) => {
    table.setColumnOrder(
      groups.flatMap((entry) =>
        entry.group === group
          ? nextIds
          : entry.columns.map((column) => column.id),
      ),
    );
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs"
        >
          <Columns3 className="size-3.5" />
          {showColumns ? '컬럼 설정' : '보기 설정'}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-0">
        <div className="flex items-center justify-between border-b border-[var(--color-border-default)] px-3 py-2">
          <span className="text-sm font-semibold">
            {showColumns ? '컬럼 설정' : '보기 설정'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs text-[var(--color-text-secondary)]"
            onClick={onReset}
          >
            초기화
          </Button>
        </div>
        {density && (
          <div className="flex items-center gap-2 border-b border-[var(--color-border-default)] px-3 py-2">
            <span className="text-xs text-[var(--color-text-secondary)]">
              행 간격
            </span>
            <div
              role="radiogroup"
              aria-label="행 간격"
              className="ml-auto flex items-center gap-0.5 rounded-[var(--radius-md)] bg-[var(--color-bg-muted)] p-0.5"
            >
              {DENSITY_OPTIONS.map((option) => {
                const on = option.value === density;
                return (
                  <Button
                    key={option.value}
                    type="button"
                    variant="ghost"
                    size="sm"
                    role="radio"
                    aria-checked={on}
                    onClick={() => onDensityChange?.(option.value)}
                    className={cn(
                      'h-6 px-2 text-xs font-normal',
                      on
                        ? 'bg-[var(--color-bg-surface)] font-semibold text-[var(--color-text-primary)] shadow-sm hover:bg-[var(--color-bg-surface)]'
                        : 'text-[var(--color-text-secondary)]',
                    )}
                  >
                    {option.label}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
        {showColumns && (
          <div className="scrollbar-thin flex max-h-80 flex-col gap-2 overflow-y-auto p-2">
            {groups.map(({ group, columns: groupColumns }) => (
              <SortableGroup
                key={group}
                label={groups.length > 1 ? GROUP_LABEL[group] : undefined}
                columns={groupColumns}
                onReorder={(nextIds) => handleGroupReorder(group, nextIds)}
              />
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

type SortableGroupProps<TData> = {
  label?: string;
  columns: Column<TData, unknown>[];
  onReorder: (nextIds: string[]) => void;
};

function SortableGroup<TData>({
  label,
  columns,
  onReorder,
}: SortableGroupProps<TData>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const ids = columns.map((column) => column.id);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(
      arrayMove(
        ids,
        ids.indexOf(String(active.id)),
        ids.indexOf(String(over.id)),
      ),
    );
  };

  return (
    <section className="flex flex-col">
      {label && (
        <p className="px-1 pb-1 text-[11px] font-semibold text-[var(--color-text-tertiary)]">
          {label}
        </p>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col">
            {columns.map((column) => (
              <SortableColumnItem key={column.id} column={column} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </section>
  );
}

function SortableColumnItem<TData>({
  column,
}: {
  column: Column<TData, unknown>;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: column.id });
  const label = getColumnLabel(column);
  const checkboxId = `data-grid-column-${column.id}`;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'flex items-center gap-2 rounded-[var(--radius-md)] px-1 py-1 text-sm',
        isDragging && 'relative z-10 bg-[var(--color-bg-subtle)] shadow-sm',
      )}
    >
      {/* ButtonProps에 ref가 없어 asChild로 감싸 드래그 활성화 노드에 ref를 단다.
          attributes가 role="button"·tabIndex·aria-* 를 채운다. */}
      <Button
        asChild
        variant="ghost"
        size="sm"
        className="h-auto cursor-grab touch-none rounded-sm p-0.5 text-[var(--color-text-tertiary)] hover:bg-transparent hover:text-[var(--color-text-secondary)] focus-visible:ring-2 focus-visible:ring-[var(--color-border-accent)] focus-visible:outline-none active:cursor-grabbing"
      >
        <span
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`${label} 순서 변경`}
        >
          <GripVertical className="size-3.5" />
        </span>
      </Button>
      <Checkbox
        id={checkboxId}
        size="sm"
        checked={column.getIsVisible()}
        disabled={!column.getCanHide()}
        onCheckedChange={(checked) => column.toggleVisibility(checked === true)}
      />
      <label
        htmlFor={checkboxId}
        className={cn(
          'flex-1 truncate',
          !column.getCanHide() && 'text-[var(--color-text-tertiary)]',
        )}
      >
        {label}
      </label>
    </li>
  );
}
