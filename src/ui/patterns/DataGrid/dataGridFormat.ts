import type {
  DataGridAlign,
  DataGridColumnMeta,
  DataGridDateFormat,
} from './DataGrid.types';

const NUMBER_FORMAT = new Intl.NumberFormat('ko-KR');
const ISO_DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/;

const DEFAULT_ALIGN: Record<
  NonNullable<DataGridColumnMeta['type']>,
  DataGridAlign
> = {
  text: 'left',
  number: 'right',
  currency: 'right',
  date: 'center',
};

export function resolveAlign(meta: DataGridColumnMeta | undefined) {
  return meta?.align ?? DEFAULT_ALIGN[meta?.type ?? 'text'];
}

export function isEmptyCellValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

function formatNumber(value: unknown): string {
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric)
    ? NUMBER_FORMAT.format(numeric)
    : String(value);
}

function toDateParts(value: unknown): [string, string, string] | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return [
      String(value.getFullYear()),
      String(value.getMonth() + 1).padStart(2, '0'),
      String(value.getDate()).padStart(2, '0'),
    ];
  }
  const match = typeof value === 'string' ? ISO_DATE_PREFIX.exec(value) : null;
  return match ? [match[1], match[2], match[3]] : null;
}

function formatDate(value: unknown, format: DataGridDateFormat): string {
  const parts = toDateParts(value);
  if (!parts) return String(value);
  const [year, month, day] = parts;
  return `${format === 'YY-MM-DD' ? year.slice(2) : year}-${month}-${day}`;
}

/**
 * `cell`을 직접 주지 않은 컬럼의 값을 문자열로 만든다. 빈 값 처리는
 * 호출하는 쪽(placeholder) 몫이라 여기서는 비어 있지 않은 값만 받는다고 본다.
 */
export function formatCellValue(
  value: unknown,
  meta: DataGridColumnMeta | undefined,
): string {
  switch (meta?.type) {
    case 'number':
      return formatNumber(value);
    case 'currency':
      return `${formatNumber(value)}${meta.currencyUnit ?? '원'}`;
    case 'date':
      return formatDate(value, meta.dateFormat ?? 'YYYY-MM-DD');
    default:
      return String(value);
  }
}
