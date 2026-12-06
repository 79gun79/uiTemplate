'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/Select/Select';

type TablePageSizeSelectProps = {
  value: number;
  options: readonly number[];
  onChange: (pageSize: number) => void;
};

/** 페이지 바의 "한 페이지 N행" 선택. 지금 값이 목록에 없어도(화면 기본값 등) 함께 보여준다. */
export function TablePageSizeSelect({
  value,
  options,
  onChange,
}: TablePageSizeSelectProps) {
  const items = options.includes(value)
    ? options
    : [...options, value].sort((a, b) => a - b);

  return (
    <Select
      size="xs"
      value={String(value)}
      onValueChange={(next) => onChange(Number(next))}
    >
      <SelectTrigger
        aria-label="한 페이지에 보일 행 수"
        className="w-auto gap-1.5 text-[var(--color-text-secondary)]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {size}행씩
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
